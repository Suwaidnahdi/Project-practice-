from typing import List
from fastapi import APIRouter, Depends
from pydantic import BaseModel

from db.models.chat_message import ChatMessage
from db.models.user import User
from api.deps import get_current_user
from services.chatbot import chat

router = APIRouter(prefix="/chat", tags=["chatbot"])


# ── Schemas ───────────────────────────────────────────────────────────────────

class ChatRequest(BaseModel):
    message: str

class ChatResponse(BaseModel):
    reply: str

class MessageResponse(BaseModel):
    role: str
    content: str
    created_at: str


# ── Routes ────────────────────────────────────────────────────────────────────

@router.post("/", response_model=ChatResponse)
async def send_message(data: ChatRequest, current_user: User = Depends(get_current_user)):
    """
    Send a message to the Scheduly scheduling assistant.
    The assistant can create events, list your schedule, and extract dates from text.
    """
    # Load last 20 messages as conversation history
    past = await ChatMessage.find(
        {"user.$id": current_user.id}
    ).sort("created_at").limit(20).to_list()

    history = [{"role": m.role, "content": m.content} for m in past]

    reply = await chat(user=current_user, user_message=data.message, history=history)

    # Persist both turns
    await ChatMessage(user=current_user, role="user", content=data.message).insert()
    await ChatMessage(user=current_user, role="assistant", content=reply).insert()

    return ChatResponse(reply=reply)


@router.get("/history", response_model=List[MessageResponse])
async def get_history(current_user: User = Depends(get_current_user)):
    """Return the full conversation history for the current user."""
    messages = await ChatMessage.find(
        {"user.$id": current_user.id}
    ).sort("created_at").to_list()

    return [
        MessageResponse(
            role=m.role,
            content=m.content,
            created_at=m.created_at.isoformat(),
        )
        for m in messages
    ]


@router.delete("/history", status_code=204)
async def clear_history(current_user: User = Depends(get_current_user)):
    """Clear the entire conversation history for the current user."""
    await ChatMessage.find({"user.$id": current_user.id}).delete()
