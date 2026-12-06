from contextlib import asynccontextmanager
import os

from fastapi import Depends, FastAPI, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import select
from sqlalchemy.orm import Session

from ai_service import (
    AIServiceError,
    generate_cricket_answer,
    get_configured_model_name,
    is_gemini_configured,
)
from database import get_db
from initialize_db import initialize_database
from models import Match, MatchEvent, Player
from schemas import (
    MatchEventCreate,
    MatchEventResponse,
    MatchResponse,
    AIAskRequest,
    AIAskResponse,
    PlayerResponse,
    PositionUpdate,
)


@asynccontextmanager
async def lifespan(_app: FastAPI):
    initialize_database()
    yield


app = FastAPI(title="StadiumLens API", version="1.0.0", lifespan=lifespan)

default_cors_origins = ["http://localhost:5173", "http://127.0.0.1:5173"]
cors_origins = [
    origin.strip().rstrip("/")
    for origin in os.getenv("CORS_ORIGINS", "").split(",")
    if origin.strip()
]
if not cors_origins:
    cors_origins = default_cors_origins
if any("*" in origin for origin in cors_origins):
    raise ValueError("CORS_ORIGINS must contain explicit frontend origins; wildcard origins are not supported.")

app.add_middleware(
    CORSMiddleware,
    allow_origins=cors_origins,
    allow_credentials=True,
    allow_methods=["GET", "POST", "PATCH"],
    allow_headers=["Content-Type"],
)


@app.get("/health")
def health_check():
    return {"success": True}


@app.get("/match", response_model=MatchResponse)
def get_match(db: Session = Depends(get_db)):
    match = db.scalar(select(Match).order_by(Match.id).limit(1))
    if match is None:
        raise HTTPException(status_code=404, detail="No match is available")
    return match


@app.get("/players", response_model=list[PlayerResponse])
def get_players(db: Session = Depends(get_db)):
    return db.scalars(select(Player).order_by(Player.id)).all()


@app.patch("/players/{player_id}/position", response_model=PlayerResponse)
def update_player_position(
    player_id: str,
    position: PositionUpdate,
    db: Session = Depends(get_db),
):
    player = db.get(Player, player_id)
    if player is None:
        raise HTTPException(status_code=404, detail=f"Player '{player_id}' was not found")

    player.previous_x = player.x
    player.previous_y = player.y
    player.x = position.x
    player.y = position.y
    player.has_moved = True
    db.commit()
    db.refresh(player)
    return player


@app.get("/events", response_model=list[MatchEventResponse])
def get_events(db: Session = Depends(get_db)):
    statement = select(MatchEvent).order_by(MatchEvent.created_at, MatchEvent.id)
    return db.scalars(statement).all()


@app.get("/ai/status")
def get_ai_status():
    """Expose safe AI configuration status without returning credentials."""
    return {
        "configured": is_gemini_configured(),
        "model": get_configured_model_name(),
    }


@app.post("/events", response_model=MatchEventResponse, status_code=status.HTTP_201_CREATED)
def create_event(event_data: MatchEventCreate, db: Session = Depends(get_db)):
    event = MatchEvent(**event_data.model_dump())
    db.add(event)
    db.commit()
    db.refresh(event)
    return event


@app.post("/ai/ask", response_model=AIAskResponse)
def ask_cricket_companion(request: AIAskRequest, db: Session = Depends(get_db)):
    match = db.scalar(select(Match).order_by(Match.id).limit(1))
    if match is None:
        raise HTTPException(status_code=404, detail="No match is available to provide context")

    players = db.scalars(select(Player).order_by(Player.team, Player.role, Player.id)).all()
    recent_events = db.scalars(
        select(MatchEvent)
        .order_by(MatchEvent.created_at.desc(), MatchEvent.id.desc())
        .limit(10)
    ).all()

    context = {
        "data_notice": "This is a local simulated sample match, not a live match feed.",
        "match": {
            "team1": match.team1,
            "team2": match.team2,
            "team1_score": match.team1_score,
            "team2_score": match.team2_score,
            "overs": match.overs,
            "run_rate": match.run_rate,
            "required_run_rate": match.required_run_rate,
            "batting_team": match.batting_team,
            "innings_status": match.innings_status,
        },
        "players": [
            {
                "id": player.id,
                "name": player.name,
                "team": player.team,
                "role": player.role,
                "current_position": {"x": player.x, "y": player.y},
                "previous_position": (
                    {"x": player.previous_x, "y": player.previous_y}
                    if player.previous_x is not None and player.previous_y is not None
                    else None
                ),
                "has_moved": player.has_moved,
            }
            for player in players
        ],
        "recent_events": [
            {
                "event_type": event.event_type,
                "title": event.title,
                "description": event.description,
                "over": event.over,
                "created_at": event.created_at.isoformat(),
            }
            for event in reversed(recent_events)
        ],
    }

    try:
        answer = generate_cricket_answer(request.question, context)
    except AIServiceError as error:
        raise HTTPException(status_code=error.status_code, detail=error.message) from None

    return AIAskResponse(answer=answer, model=get_configured_model_name())
