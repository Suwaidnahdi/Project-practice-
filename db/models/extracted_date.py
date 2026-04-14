from datetime import datetime
from typing import Optional
from beanie import Document, Link
from pydantic import Field
from db.models.user import User
from db.models.document import Document as UserDocument


class ExtractedDate(Document):
    """
    A date/time extracted from a document by the AI parser.
    Tracks whether it has been converted into a CalendarEvent.
    """
    user: Link[User]
    document: Link[UserDocument]
    extracted_datetime: datetime          # the actual date/time found
    context: Optional[str] = None         # surrounding sentence where date appeared
    label: Optional[str] = None           # e.g. "deadline", "meeting", "reminder"
    confidence: float = 1.0               # 0.0–1.0, how sure the parser was
    is_converted: bool = False            # True once a CalendarEvent is created
    created_at: datetime = Field(default_factory=datetime.utcnow)

    class Settings:
        name = "extracted_dates"
