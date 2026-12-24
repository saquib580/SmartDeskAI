
import os

import httpx
from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

load_dotenv()

# Register all SQLAlchemy models before loading API routers.
from app.models.ticket import Ticket
from app.models.user import User
from app.models.role import Role
from app.models.permission import Permission
from app.models.refresh_token import RefreshToken

from app.database.connection import check_database_connection
from app.api.auth import router as auth_router
from app.api.tickets import router as tickets_router
from app.api.users import router as users_router
from app.models.ai_conversation import AIConversation
from app.models.ai_message import AIMessage
from app.api.ai_chat import router as ai_chat_router
from app.schemas import ai_chat



app = FastAPI(
    title="SmartDesk AI",
    description="AI-powered enterprise support system",
    version="1.0.0"
)


# Allow React frontend to access the backend.
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        os.getenv("FRONTEND_URL", "http://localhost:5173")
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


OLLAMA_URL = os.getenv(
    "OLLAMA_URL",
    "http://127.0.0.1:11434"
)

OLLAMA_MODEL = os.getenv(
    "OLLAMA_MODEL",
    "llama3.2:1b"
)


@app.get("/")
def root():
    return {"message": "Welcome to SmartDesk AI"}


@app.get("/api/health")
def health():
    return {
        "status": "success",
        "message": "FastAPI backend is running"
    }


@app.get("/api/health/db")
def database_health():
    try:
        check_database_connection()

        return {
            "status": "success",
            "message": "MySQL connected successfully"
        }

    except Exception:
        raise HTTPException(
            status_code=503,
            detail="MySQL connection failed. Check database configuration."
        )


class AIRequest(BaseModel):
    ticket: str


@app.post("/api/ai/analyze")
async def analyze_ticket(request: AIRequest):

    prompt = f"""
    You are an enterprise IT support assistant.

    Analyze this support ticket:
    {request.ticket}

    Return:
    1. Category
    2. Priority
    3. Short summary
    4. Three troubleshooting suggestions
    """

    try:
        async with httpx.AsyncClient(timeout=120.0) as client:
            response = await client.post(
                f"{OLLAMA_URL}/api/generate",
                json={
                    "model": OLLAMA_MODEL,
                    "prompt": prompt,
                    "stream": False
                }
            )

        response.raise_for_status()
        result = response.json()

        return {
            "status": "success",
            "analysis": result.get("response", "")
        }

    except httpx.HTTPError:
        raise HTTPException(
            status_code=503,
            detail="AI service is unavailable. Check Ollama."
        )

    except Exception:
        raise HTTPException(
            status_code=500,
            detail="An unexpected error occurred while analyzing the ticket."
        )


# Register each router exactly once.
app.include_router(auth_router)
app.include_router(tickets_router)
app.include_router(ai_chat_router)
