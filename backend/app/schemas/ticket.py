
from datetime import datetime
from pydantic import BaseModel, ConfigDict, Field


class TicketCreate(BaseModel):
    title: str = Field(min_length=3, max_length=255)
    description: str = Field(min_length=5)
    requester: str = Field(min_length=2, max_length=150)
    category: str = Field(min_length=2, max_length=100)
    priority: str = "Medium"


class TicketUpdate(BaseModel):
    title: str | None = None
    description: str | None = None
    requester: str | None = None
    category: str | None = None
    priority: str | None = None
    status: str | None = None


class TicketResponse(BaseModel):
    id: int
    title: str
    description: str
    requester: str
    category: str
    priority: str
    status: str
    created_at: datetime
    updated_at: datetime

    # Allow Pydantic to read values from SQLAlchemy objects.
    model_config = ConfigDict(from_attributes=True)
