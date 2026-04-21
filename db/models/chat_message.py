from datetime import datetime
from beanie import Document, Link
from pydantic import Field
from db.models.user import User


class ChatMessage(Document):
    """Stores conversation history between a user and the scheduling assistant."""
    user: Link[User]
    role: str        # "user" | "assistant"
    content: str
    created_at: datetime = Field(default_factory=datetime.utcnow)

    class Settings:
        name = "chat_messages"
