from datetime import datetime

from sqlalchemy import Boolean, DateTime, Float, Integer, String, Text
from sqlalchemy.orm import Mapped, mapped_column

from database import Base


class Match(Base):
    __tablename__ = "matches"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    team1: Mapped[str] = mapped_column(String(80), nullable=False)
    team2: Mapped[str] = mapped_column(String(80), nullable=False)
    team1_score: Mapped[str] = mapped_column(String(30), nullable=False)
    team2_score: Mapped[str] = mapped_column(String(30), nullable=False)
    overs: Mapped[str] = mapped_column(String(20), nullable=False)
    run_rate: Mapped[float] = mapped_column(Float, nullable=False)
    required_run_rate: Mapped[float] = mapped_column(Float, nullable=False)
    batting_team: Mapped[str] = mapped_column(String(80), nullable=False)
    innings_status: Mapped[str] = mapped_column(String(200), nullable=False)


class Player(Base):
    __tablename__ = "players"

    # String IDs preserve the stable player IDs used by the frontend sample.
    id: Mapped[str] = mapped_column(String(40), primary_key=True)
    name: Mapped[str] = mapped_column(String(100), nullable=False)
    team: Mapped[str] = mapped_column(String(80), nullable=False)
    role: Mapped[str] = mapped_column(String(100), nullable=False)
    x: Mapped[float] = mapped_column(Float, nullable=False)
    y: Mapped[float] = mapped_column(Float, nullable=False)
    previous_x: Mapped[float | None] = mapped_column(Float, nullable=True)
    previous_y: Mapped[float | None] = mapped_column(Float, nullable=True)
    has_moved: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)


class MatchEvent(Base):
    __tablename__ = "match_events"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    event_type: Mapped[str] = mapped_column(String(30), nullable=False)
    title: Mapped[str] = mapped_column(String(200), nullable=False)
    description: Mapped[str] = mapped_column(Text, nullable=False)
    over: Mapped[str] = mapped_column(String(20), nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow, nullable=False)
