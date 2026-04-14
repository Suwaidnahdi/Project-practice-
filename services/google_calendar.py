"""
Google Calendar integration service.

Flow:
  1. Call get_auth_url()  → redirect user to Google login
  2. Google redirects back with ?code=...
  3. Call exchange_code(code) → get tokens, save to User in DB
  4. Call create_event(user, event) → push CalendarEvent to Google
"""

import os
from datetime import datetime, timezone
from dotenv import load_dotenv

from google.oauth2.credentials import Credentials
from google.auth.transport.requests import Request
from google_auth_oauthlib.flow import Flow
from googleapiclient.discovery import build

from db.models.user import GoogleTokens, User
from db.models.calendar_event import CalendarEvent

load_dotenv()

SCOPES = ["https://www.googleapis.com/auth/calendar"]

CLIENT_CONFIG = {
    "web": {
        "client_id": os.getenv("GOOGLE_CLIENT_ID"),
        "client_secret": os.getenv("GOOGLE_CLIENT_SECRET"),
        "redirect_uris": [os.getenv("GOOGLE_REDIRECT_URI")],
        "auth_uri": "https://accounts.google.com/o/oauth2/auth",
        "token_uri": "https://oauth2.googleapis.com/token",
    }
}


def get_auth_url(state: str = "") -> str:
    """Generate the Google OAuth2 URL to send the user to."""
    flow = Flow.from_client_config(
        CLIENT_CONFIG,
        scopes=SCOPES,
        redirect_uri=os.getenv("GOOGLE_REDIRECT_URI"),
    )
    auth_url, _ = flow.authorization_url(
        access_type="offline",
        include_granted_scopes="true",
        prompt="consent",  # force refresh_token to always be returned
        state=state,
    )
    return auth_url


async def exchange_code(code: str, user: User) -> User:
    """
    Exchange the OAuth2 code for tokens and save them on the user document.
    Call this once the user is redirected back with ?code=...
    """
    flow = Flow.from_client_config(
        CLIENT_CONFIG,
        scopes=SCOPES,
        redirect_uri=os.getenv("GOOGLE_REDIRECT_URI"),
    )
    flow.fetch_token(code=code)
    creds = flow.credentials

    user.google_tokens = GoogleTokens(
        access_token=creds.token,
        refresh_token=creds.refresh_token,
        token_expiry=creds.expiry or datetime.now(timezone.utc),
        scopes=list(creds.scopes or SCOPES),
    )
    user.updated_at = datetime.utcnow()
    await user.save()
    return user


def _build_service(user: User):
    """Build an authenticated Google Calendar API client for this user."""
    tokens = user.google_tokens
    creds = Credentials(
        token=tokens.access_token,
        refresh_token=tokens.refresh_token,
        token_uri="https://oauth2.googleapis.com/token",
        client_id=os.getenv("GOOGLE_CLIENT_ID"),
        client_secret=os.getenv("GOOGLE_CLIENT_SECRET"),
        scopes=tokens.scopes,
    )

    # Auto-refresh if expired
    if creds.expired and creds.refresh_token:
        creds.refresh(Request())
        tokens.access_token = creds.token
        tokens.token_expiry = creds.expiry

    return build("calendar", "v3", credentials=creds)


async def create_event(user: User, event: CalendarEvent) -> CalendarEvent:
    """
    Push a CalendarEvent to the user's Google Calendar.
    Updates event.google_event_id and event.is_synced on success.
    """
    service = _build_service(user)

    google_event = {
        "summary": event.title,
        "description": event.description or "",
        "location": event.location or "",
        "start": {
            "dateTime": event.start_datetime.isoformat(),
            "timeZone": "UTC",
        },
        "end": {
            "dateTime": event.end_datetime.isoformat(),
            "timeZone": "UTC",
        },
    }

    result = service.events().insert(
        calendarId=event.google_calendar_id,
        body=google_event,
    ).execute()

    event.google_event_id = result["id"]
    event.is_synced = True
    event.updated_at = datetime.utcnow()
    await event.save()
    return event


async def delete_event(user: User, event: CalendarEvent) -> bool:
    """Remove an event from Google Calendar and mark it as unsynced."""
    if not event.google_event_id:
        return False

    service = _build_service(user)
    service.events().delete(
        calendarId=event.google_calendar_id,
        eventId=event.google_event_id,
    ).execute()

    event.google_event_id = None
    event.is_synced = False
    event.updated_at = datetime.utcnow()
    await event.save()
    return True
