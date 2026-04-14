from datetime import datetime
from typing import Optional
from beanie import Document, Link
from pydantic import Field
from db.models.user import User
from db.models.extracted_date import ExtractedDate


class CalendarEvent(Document):
    """
    A calendar event created from an extracted date.
    google_event_id is populated after the event is pushed to Google Calendar.
    """
    user: Link[User]
    extracted_date: Optional[Link[ExtractedDate]] = None  # source, if created from a doc
    title: str
    description: Optional[str] = None
    start_datetime: datetime
    end_datetime: datetime
    location: Optional[str] = None

    # Google Calendar sync fields
    google_event_id: Optional[str] = None       # ID assigned by Google after sync
    google_calendar_id: str = "primary"          # which calendar to push to
    is_synced: bool = False                      # True after successful push to Google

    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)

    class Settings:
        name = "calendar_events"
