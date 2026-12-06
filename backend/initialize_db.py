from datetime import datetime, timedelta

from sqlalchemy import select

from database import Base, SessionLocal, engine
from models import Match, MatchEvent, Player
from seed_data import SAMPLE_EVENTS, SAMPLE_MATCH, SAMPLE_PLAYERS


def initialize_database():
    """Create tables and insert the demo match once, if it is not present."""
    Base.metadata.create_all(bind=engine)

    with SessionLocal() as db:
        if db.scalar(select(Match.id).limit(1)) is None:
            db.add(Match(**SAMPLE_MATCH))

        existing_player_ids = set(db.scalars(select(Player.id)).all())
        for player_data in SAMPLE_PLAYERS:
            if player_data["id"] not in existing_player_ids:
                db.add(Player(**player_data))

        if db.scalar(select(MatchEvent.id).limit(1)) is None:
            now = datetime.utcnow()
            for index, event_data in enumerate(SAMPLE_EVENTS):
                db.add(MatchEvent(**event_data, created_at=now - timedelta(minutes=len(SAMPLE_EVENTS) - index)))

        db.commit()
