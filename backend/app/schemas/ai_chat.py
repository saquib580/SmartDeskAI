
from datetime import datetime
from pydantic import BaseModel, Field


class ChatCreateRequest(BaseModel):
    title: str = Field(
        default="New conversation",
        min_length=1,
        max_length=200,
    )


class ChatMessageRequest(BaseModel):
    message: str = Field(
        min_length=1,
        max_length=12000,
    )


class AIMessageResponse(BaseModel):
    id: int
    role: str
    content: str
    created_at: datetime


class AIConversationResponse(BaseModel):
    id: int
    title: str
    created_at: datetime
    updated_at: datetime


class AIConversationDetailResponse(AIConversationResponse):
    messages: list[AIMessageResponse]


class ChatReplyResponse(BaseModel):
    conversation_id: int
    user_message: AIMessageResponse
    assistant_message: AIMessageResponse
