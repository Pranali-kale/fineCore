
from datetime import datetime
from typing import Literal, Optional

from pydantic import BaseModel, ConfigDict, Field, field_validator


class TaskInput(BaseModel):
    model_config = ConfigDict(extra="forbid")

    id: str = Field(min_length=1, max_length=100)
    assignee_id: str = Field(min_length=1, max_length=100)
    status: Literal["TODO", "IN_PROGRESS", "COMPLETED"]
    created_at: datetime
    due_date: Optional[datetime] = None
    completed_at: Optional[datetime] = None

    @field_validator("created_at", "due_date", "completed_at")
    @classmethod
    def require_timezone(cls, value):
        if value is not None and (
            value.tzinfo is None or value.utcoffset() is None
        ):
            raise ValueError("Datetime must include timezone")
        return value

    @field_validator("completed_at")
    @classmethod
    def validate_completion(cls, value, info):
        if value is not None:
            if info.data.get("status") != "COMPLETED":
                raise ValueError(
                    "Only completed tasks can have completed_at"
                )

            created_at = info.data.get("created_at")
            if created_at and value < created_at:
                raise ValueError(
                    "completed_at cannot be earlier than created_at"
                )
        return value


class ProjectInput(BaseModel):
    model_config = ConfigDict(extra="forbid")

    id: str = Field(min_length=1, max_length=100)
    name: str = Field(min_length=1, max_length=150)
    tasks: list[TaskInput] = Field(default_factory=list, max_length=10000)


class AnalyticsRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    organization_id: str = Field(min_length=1, max_length=100)
    projects: list[ProjectInput] = Field(max_length=500)
