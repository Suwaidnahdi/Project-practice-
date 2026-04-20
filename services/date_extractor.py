"""
AI date extraction service using OpenAI.
Parses unstructured text and returns normalized ISO 8601 datetimes.
"""

import json
import os
from datetime import datetime
from typing import Optional

from openai import AsyncOpenAI

_client: Optional[AsyncOpenAI] = None

SYSTEM_PROMPT = """You are a date and time extraction engine for a scheduling application.

Your job is to extract ALL date and time references from the provided text and normalize them into structured data.

EXTRACTION RULES:
- Extract absolute dates (e.g., "January 15th", "2024-03-20", "15/01/2024")
- Extract relative dates (e.g., "tomorrow", "next Monday", "in 3 days", "next week")
- Extract time expressions (e.g., "at 3pm", "at noon", "in the morning")
- Extract date ranges — treat each endpoint as a separate event

NORMALIZATION RULES:
- Normalize all dates to ISO 8601 format: YYYY-MM-DD HH:MM
- If no time is given, default to 09:00
- Resolve time-of-day expressions:
    morning   → 09:00
    afternoon → 15:00
    evening   → 19:00
    night     → 21:00
    noon      → 12:00
    midnight  → 00:00
- Use the provided reference_date to resolve relative dates (e.g., "tomorrow", "next Monday")
- If year is missing, assume the current or nearest upcoming year

OUTPUT FORMAT:
Return ONLY a valid JSON object — no explanation, no markdown, no extra text.

{
  "events": [
    {
      "original_text": "<exact phrase from the input>",
      "normalized_datetime": "YYYY-MM-DD HH:MM",
      "confidence": <float between 0.0 and 1.0>
    }
  ]
}

If no dates are found, return: {"events": []}"""


def _get_client() -> AsyncOpenAI:
    global _client
    if _client is None:
        _client = AsyncOpenAI(api_key=os.getenv("OPENAI_API_KEY"))
    return _client


async def extract_dates(text: str, reference_date: Optional[datetime] = None) -> list[dict]:
    """
    Extract and normalize date/time expressions from unstructured text.

    Args:
        text: The raw document text to analyze.
        reference_date: Used to resolve relative dates. Defaults to now.

    Returns:
        List of dicts: [{"original_text": str, "normalized_datetime": str, "confidence": float}]
    """
    if not text or not text.strip():
        return []

    ref = reference_date or datetime.utcnow()
    ref_str = ref.strftime("%Y-%m-%d %H:%M")

    user_message = f"reference_date: {ref_str}\n\nText to analyze:\n{text}"

    client = _get_client()

    response = await client.chat.completions.create(
        model="gpt-4o",
        messages=[
            {"role": "system", "content": SYSTEM_PROMPT},
            {"role": "user", "content": user_message},
        ],
        response_format={"type": "json_object"},  # forces valid JSON output
        temperature=0,
    )

    raw = response.choices[0].message.content.strip()

    try:
        data = json.loads(raw)
        return data.get("events", [])
    except json.JSONDecodeError:
        print(f"[date_extractor] JSON parse error. Raw response: {raw[:300]}")
        return []
