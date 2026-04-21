from datetime import datetime
from beanie import Document
from pydantic import Field


class BlacklistedToken(Document):
    """
    Stores invalidated JWT tokens after logout.
    MongoDB TTL index auto-deletes them once they expire.
    """
    token: str
    expires_at: datetime = Field(default_factory=datetime.utcnow)

    class Settings:
        name = "blacklisted_tokens"
