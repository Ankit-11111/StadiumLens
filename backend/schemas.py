from datetime import datetime
from math import isfinite

from pydantic import BaseModel, ConfigDict, Field, field_validator


class MatchResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    team1: str
    team2: str
    team1_score: str
    team2_score: str
    overs: str
    run_rate: float
    required_run_rate: float
    batting_team: str
    innings_status: str


class PlayerResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    name: str
    team: str
    role: str
    x: float
    y: float
    previous_x: float | None
    previous_y: float | None
    has_moved: bool


class PositionUpdate(BaseModel):
    x: float = Field(ge=0, le=600)
    y: float = Field(ge=0, le=720)


class MatchEventCreate(BaseModel):
    event_type: str = Field(min_length=1, max_length=30)
    title: str = Field(min_length=1, max_length=200)
    description: str = Field(min_length=1, max_length=500)
    over: str = Field(min_length=1, max_length=20)

    @field_validator("event_type", "title", "description", "over")
    @classmethod
    def event_fields_must_not_be_blank(cls, value: str) -> str:
        cleaned_value = value.strip()
        if not cleaned_value:
            raise ValueError("Event fields cannot be blank")
        return cleaned_value

    @field_validator("over")
    @classmethod
    def over_must_be_nonnegative_number(cls, value: str) -> str:
        try:
            over_number = float(value)
        except ValueError as error:
            raise ValueError("Over must be a non-negative number such as 32.4") from error
        if not isfinite(over_number) or over_number < 0:
            raise ValueError("Over must be a non-negative number such as 32.4")
        return value


class MatchEventResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    event_type: str
    title: str
    description: str
    over: str
    created_at: datetime


class AIAskRequest(BaseModel):
    question: str = Field(min_length=1, max_length=1000)

    @field_validator("question")
    @classmethod
    def question_must_not_be_blank(cls, value: str) -> str:
        question = value.strip()
        if not question:
            raise ValueError("Question cannot be blank")
        return question


class AIAskResponse(BaseModel):
    answer: str
    model: str
