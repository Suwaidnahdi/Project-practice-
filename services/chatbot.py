"""
Scheduling assistant chatbot using OpenAI function calling.
Maps natural language to existing Scheduly actions.
"""

import json
import os
from datetime import datetime, timedelta
from typing import Optional
from openai import AsyncOpenAI

from db.models.user import User
from db.models.calendar_event import CalendarEvent
from db.models.extracted_date import ExtractedDate
from services.google_calendar import create_event as google_create_event
from services.date_extractor import extract_dates

_client: Optional[AsyncOpenAI] = None

SYSTEM_PROMPT = f"""You are Scheduly Assistant, a helpful AI scheduling assistant.
Today's date is {datetime.utcnow().strftime("%Y-%m-%d")}.

You help users manage their schedule by:
- Creating calendar events from natural language
- Listing their upcoming events
- Extracting dates from text they share with you
- Answering questions about their schedule

Always confirm details before creating events. When a user says something like
"schedule a meeting next Monday at 3pm", use the create_calendar_event tool.
Be concise, friendly, and proactive about helping with scheduling tasks."""

TOOLS = [
    {
        "type": "function",
        "function": {
            "name": "create_calendar_event",
            "description": "Create a new calendar event for the user. Use this when the user wants to schedule something.",
            "parameters": {
                "type": "object",
                "properties": {
                    "title": {
                        "type": "string",
                        "description": "Title of the event e.g. 'Team Meeting', 'Doctor Appointment'",
                    },
                    "start_datetime": {
                        "type": "string",
                        "description": "Start date and time in ISO 8601 format: YYYY-MM-DDTHH:MM:SS",
                    },
                    "end_datetime": {
                        "type": "string",
                        "description": "End date and time in ISO 8601 format. Default to 1 hour after start if not specified.",
                    },
                    "description": {
                        "type": "string",
                        "description": "Optional description or notes for the event",
                    },
                },
                "required": ["title", "start_datetime", "end_datetime"],
            },
        },
    },
    {
        "type": "function",
        "function": {
            "name": "list_calendar_events",
            "description": "List the user's upcoming calendar events.",
            "parameters": {
                "type": "object",
                "properties": {
                    "limit": {
                        "type": "integer",
                        "description": "Number of events to return. Default 5.",
                    }
                },
                "required": [],
            },
        },
    },
    {
        "type": "function",
        "function": {
            "name": "extract_dates_from_text",
            "description": "Extract and normalize dates from a block of text the user provides.",
            "parameters": {
                "type": "object",
                "properties": {
                    "text": {
                        "type": "string",
                        "description": "The text to extract dates from",
                    }
                },
                "required": ["text"],
            },
        },
    },
]


def _get_client() -> AsyncOpenAI:
    global _client
    if _client is None:
        _client = AsyncOpenAI(api_key=os.getenv("OPENAI_API_KEY"))
    return _client


async def _handle_tool_call(tool_name: str, args: dict, user: User) -> str:
    """Execute a tool call and return the result as a string."""

    if tool_name == "create_calendar_event":
        try:
            start = datetime.fromisoformat(args["start_datetime"])
            end = datetime.fromisoformat(args["end_datetime"])
        except ValueError:
            return "Error: invalid datetime format. Please try again."

        event = CalendarEvent(
            user=user,
            title=args["title"],
            description=args.get("description"),
            start_datetime=start,
            end_datetime=end,
        )
        await event.insert()

        # Re-fetch user to get latest google_tokens before syncing
        fresh_user = await User.get(str(user.id))
        if fresh_user and fresh_user.google_tokens:
            try:
                event = await google_create_event(fresh_user, event)
                return (
                    f"Event '{event.title}' created and synced to Google Calendar. "
                    f"Start: {start.strftime('%A, %B %d at %I:%M %p')}"
                )
            except Exception as e:
                print(f"[chatbot] Google sync failed: {e}")

        return (
            f"Event '{event.title}' saved. "
            f"Start: {start.strftime('%A, %B %d at %I:%M %p')}. "
            f"Google Calendar not connected — visit /auth/google/connect to sync."
        )

    if tool_name == "list_calendar_events":
        limit = args.get("limit", 5)
        events = await CalendarEvent.find(
            {"user.$id": user.id}
        ).sort("-start_datetime").limit(limit).to_list()

        if not events:
            return "You have no calendar events yet."

        lines = []
        for e in events:
            synced = "✓ Google" if e.is_synced else "local only"
            lines.append(f"- {e.title} | {e.start_datetime.strftime('%b %d, %Y at %I:%M %p')} ({synced})")
        return "\n".join(lines)

    if tool_name == "extract_dates_from_text":
        events = await extract_dates(args["text"])
        if not events:
            return "No dates found in the provided text."
        lines = [
            f"- '{e['original_text']}' → {e['normalized_datetime']} (confidence: {round(e['confidence'] * 100)}%)"
            for e in events
        ]
        return "Extracted dates:\n" + "\n".join(lines)

    return "Unknown tool."


async def chat(user: User, user_message: str, history: list[dict]) -> str:
    """
    Send a message to the assistant and get a response.

    Args:
        user: The current authenticated user.
        user_message: The new message from the user.
        history: Previous messages as [{"role": "user"|"assistant", "content": "..."}]

    Returns:
        The assistant's reply as a string.
    """
    client = _get_client()

    messages = [{"role": "system", "content": SYSTEM_PROMPT}]
    messages.extend(history)
    messages.append({"role": "user", "content": user_message})

    # Agentic loop — keep going until no more tool calls
    while True:
        response = await client.chat.completions.create(
            model="gpt-4o",
            messages=messages,
            tools=TOOLS,
            tool_choice="auto",
            temperature=0.4,
        )

        choice = response.choices[0]

        if choice.finish_reason == "tool_calls":
            # Execute all tool calls
            messages.append(choice.message)

            for tool_call in choice.message.tool_calls:
                args = json.loads(tool_call.function.arguments)
                result = await _handle_tool_call(tool_call.function.name, args, user)

                messages.append({
                    "role": "tool",
                    "tool_call_id": tool_call.id,
                    "content": result,
                })
            # Loop back so the model can read tool results and respond
            continue

        # No more tool calls — return the final text response
        return choice.message.content or ""
