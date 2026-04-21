from datetime import datetime
from typing import Optional
from beanie import Document
from pydantic import BaseModel, EmailStr, Field


class GoogleTokens(BaseModel):
    """OAuth2 tokens returned after a user connects their Google account."""
    access_token: str
    refresh_token: str
    token_expiry: datetime
    scopes: list[str] = []


class User(Document):
    """
    Represents a Scheduly user account.
    google_tokens is populated after the user completes Google OAuth.
    """
    email: EmailStr
    hashed_password: str
    full_name: str
    is_active: bool = True
    google_tokens: Optional[GoogleTokens] = None  # set after Google OAuth
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)

    class Settings:
        name = "users"
