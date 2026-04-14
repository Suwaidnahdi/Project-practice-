from datetime import datetime
from typing import Optional, List
from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel
from beanie import PydanticObjectId

from db.models.calendar_event import CalendarEvent
from db.models.user import User
from api.deps import get_current_user
from services.google_calendar import create_event, delete_event

router = APIRouter(prefix="/events", tags=["calendar events"])


# ── Schemas ───────────────────────────────────────────────────────────────────

class CalendarEventCreate(BaseModel):
    title: str
    description: Optional[str] = None
    start_datetime: datetime
    end_datetime: datetime
    location: Optional[str] = None
    extracted_date_id: Optional[str] = None   # link to the source extracted date

class CalendarEventResponse(BaseModel):
    id: str
    title: str
    description: Optional[str]
    start_datetime: datetime
    end_datetime: datetime
    location: Optional[str]
    is_synced: bool
    google_event_id: Optional[str]
    created_at: datetime


# ── Routes ────────────────────────────────────────────────────────────────────

@router.post("/", response_model=CalendarEventResponse, status_code=status.HTTP_201_CREATED)
async def create_calendar_event(data: CalendarEventCreate, current_user: User = Depends(get_current_user)):
    """Create a new calendar event (saved to DB, not yet synced to Google)."""
    event = CalendarEvent(
        user=current_user,
        title=data.title,
        description=data.description,
        start_datetime=data.start_datetime,
        end_datetime=data.end_datetime,
        location=data.location,
    )
    await event.insert()
    return _to_response(event)


@router.get("/", response_model=List[CalendarEventResponse])
async def list_events(current_user: User = Depends(get_current_user)):
    """List all calendar events for the current user."""
    events = await CalendarEvent.find({"user.$id": current_user.id}).to_list()
    return [_to_response(e) for e in events]


@router.get("/{event_id}", response_model=CalendarEventResponse)
async def get_event(event_id: PydanticObjectId, current_user: User = Depends(get_current_user)):
    """Get a single calendar event."""
    event = await CalendarEvent.get(event_id)
    if not event or event.user.ref.id != current_user.id:
        raise HTTPException(status_code=404, detail="Event not found")
    return _to_response(event)


@router.delete("/{event_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_calendar_event(event_id: PydanticObjectId, current_user: User = Depends(get_current_user)):
    """Delete an event from DB and from Google Calendar if synced."""
    event = await CalendarEvent.get(event_id)
    if not event or event.user.ref.id != current_user.id:
        raise HTTPException(status_code=404, detail="Event not found")

    if event.is_synced:
        await delete_event(current_user, event)
    await event.delete()


@router.post("/{event_id}/sync", response_model=CalendarEventResponse)
async def sync_event_to_google(event_id: PydanticObjectId, current_user: User = Depends(get_current_user)):
    """Push a calendar event to the user's Google Calendar."""
    if not current_user.google_tokens:
        raise HTTPException(
            status_code=400,
            detail="Google Calendar not connected. Visit /auth/google/connect first."
        )

    event = await CalendarEvent.get(event_id)
    if not event or event.user.ref.id != current_user.id:
        raise HTTPException(status_code=404, detail="Event not found")

    if event.is_synced:
        raise HTTPException(status_code=400, detail="Event is already synced to Google Calendar")

    event = await create_event(current_user, event)
    return _to_response(event)


# ── Helper ────────────────────────────────────────────────────────────────────

def _to_response(event: CalendarEvent) -> CalendarEventResponse:
    return CalendarEventResponse(
        id=str(event.id),
        title=event.title,
        description=event.description,
        start_datetime=event.start_datetime,
        end_datetime=event.end_datetime,
        location=event.location,
        is_synced=event.is_synced,
        google_event_id=event.google_event_id,
        created_at=event.created_at,
    )
