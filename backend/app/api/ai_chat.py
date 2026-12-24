
from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.dependencies import get_current_user
from app.database.session import get_db
from app.models.ai_conversation import AIConversation
from app.models.ai_message import AIMessage
from app.schemas.ai_chat import (
    ChatCreateRequest,
    ChatMessageRequest,
    AIConversationResponse,
    AIConversationDetailResponse,
    ChatReplyResponse,
)
from app.services.ollama_service import (
    generate_chat_response,
    OllamaServiceError,
)


router = APIRouter(
    prefix="/api/ai/conversations",
    tags=["AI Assistant"],
)


def get_owned_conversation(
    db: Session,
    conversation_id: int,
    user_id: int,
):
    conversation = (
        db.query(AIConversation)
        .filter(
            AIConversation.id == conversation_id,
            AIConversation.user_id == user_id,
        )
        .first()
    )

    if not conversation:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Conversation not found.",
        )

    return conversation


@router.post(
    "",
    response_model=AIConversationResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_conversation(
    payload: ChatCreateRequest,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    conversation = AIConversation(
        user_id=current_user.id,
        title=payload.title.strip() or "New conversation",
    )

    db.add(conversation)
    db.commit()
    db.refresh(conversation)

    return conversation


@router.get("", response_model=list[AIConversationResponse])
def list_conversations(
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    return (
        db.query(AIConversation)
        .filter(AIConversation.user_id == current_user.id)
        .order_by(AIConversation.updated_at.desc())
        .all()
    )


@router.get(
    "/{conversation_id}",
    response_model=AIConversationDetailResponse,
)
def get_conversation(
    conversation_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    conversation = get_owned_conversation(
        db,
        conversation_id,
        current_user.id,
    )

    return conversation


@router.post(
    "/{conversation_id}/messages",
    response_model=ChatReplyResponse,
)
async def send_message(
    conversation_id: int,
    payload: ChatMessageRequest,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    conversation = get_owned_conversation(
        db,
        conversation_id,
        current_user.id,
    )

    message_text = payload.message.strip()

    if not message_text:
        raise HTTPException(
            status_code=422,
            detail="Message cannot be empty.",
        )

    # Store the user's message first.
    user_message = AIMessage(
        conversation_id=conversation.id,
        role="user",
        content=message_text,
    )

    db.add(user_message)

    # Automatically use the first message as the conversation title.
    if conversation.title == "New conversation":
        conversation.title = message_text[:60]

    conversation.updated_at = datetime.now(timezone.utc)

    db.commit()
    db.refresh(user_message)

    # Load recent conversation history for context.
    history_rows = (
        db.query(AIMessage)
        .filter(AIMessage.conversation_id == conversation.id)
        .order_by(AIMessage.created_at.desc(), AIMessage.id.desc())
        .limit(20)
        .all()
    )

    history = [
        {
            "role": item.role,
            "content": item.content,
        }
        for item in reversed(history_rows)
    ]

    try:
        answer = await generate_chat_response(history)

    except OllamaServiceError as exc:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail=str(exc),
        ) from exc

    assistant_message = AIMessage(
        conversation_id=conversation.id,
        role="assistant",
        content=answer,
    )

    db.add(assistant_message)
    conversation.updated_at = datetime.now(timezone.utc)

    db.commit()
    db.refresh(assistant_message)
    db.refresh(conversation)

    return {
        "conversation_id": conversation.id,
        "user_message": user_message,
        "assistant_message": assistant_message,
    }


@router.patch(
    "/{conversation_id}",
    response_model=AIConversationResponse,
)
def rename_conversation(
    conversation_id: int,
    payload: ChatCreateRequest,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    conversation = get_owned_conversation(
        db,
        conversation_id,
        current_user.id,
    )

    conversation.title = payload.title.strip()
    conversation.updated_at = datetime.now(timezone.utc)

    db.commit()
    db.refresh(conversation)

    return conversation


@router.delete(
    "/{conversation_id}",
    status_code=status.HTTP_204_NO_CONTENT,
)
def delete_conversation(
    conversation_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    conversation = get_owned_conversation(
        db,
        conversation_id,
        current_user.id,
    )

    db.delete(conversation)
    db.commit()

    return None
