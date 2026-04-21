from datetime import datetime
from typing import List, Optional
from fastapi import APIRouter, Depends
from pydantic import BaseModel

from db.models.calendar_event import CalendarEvent
from db.models.user import User
from api.deps import get_current_user

router = APIRouter(prefix="/suggestions", tags=["suggestions"])


class SuggestionResponse(BaseModel):
    id: str
    body: str
    detail: Optional[str] = None
    primary: Optional[str] = None


@router.get("/", response_model=List[SuggestionResponse])
async def get_suggestions(current_user: User = Depends(get_current_user)):
    """
    Return AI scheduling suggestions based on the user's upcoming calendar events.
    """
    events = await CalendarEvent.find(
        {"user.$id": current_user.id}
    ).sort("start_datetime").limit(20).to_list()

    suggestions = []

    if not current_user.google_tokens:
        suggestions.append(SuggestionResponse(
            id="s-connect",
            body="Connect Google Calendar to sync your events automatically.",
            detail="Visit /auth/google/connect to get started.",
            primary="Connect",
        ))

    if not events:
        suggestions.append(SuggestionResponse(
            id="s-upload",
            body="Upload a document to extract dates and add them to your calendar.",
            detail="Supports PDF, DOCX, and TXT files.",
            primary="Upload",
        ))
        return suggestions

    now = datetime.utcnow()
    upcoming = [e for e in events if e.start_datetime > now]
    unsynced = [e for e in upcoming if not e.is_synced]

    if unsynced:
        suggestions.append(SuggestionResponse(
            id="s-sync",
            body=f"You have {len(unsynced)} event{'s' if len(unsynced) > 1 else ''} not yet synced to Google Calendar.",
            detail="Sync them to keep your calendar up to date.",
            primary="Sync now",
        ))

    if len(upcoming) >= 3:
        suggestions.append(SuggestionResponse(
            id="s-busy",
            body=f"You have {len(upcoming)} upcoming events. Want to block focus time?",
            detail="Add a focus block to protect your deep work hours.",
            primary="Block time",
        ))

    suggestions.append(SuggestionResponse(
        id="s-upload",
        body="Have a new document with deadlines? Upload it to extract dates automatically.",
        primary="Upload document",
    ))

    return suggestions[:3]
