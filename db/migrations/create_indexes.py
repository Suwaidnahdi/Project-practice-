"""
Migration: create_indexes
Run once to set up all MongoDB indexes for the Scheduly database.
Usage: python -m db.migrations.create_indexes
"""

import asyncio
from motor.motor_asyncio import AsyncIOMotorClient
from pymongo import ASCENDING, DESCENDING, IndexModel
import os
from dotenv import load_dotenv

load_dotenv()


async def run():
    client = AsyncIOMotorClient(os.getenv("MONGODB_URI"))
    db = client.scheduly

    # ── users ────────────────────────────────────────────────
    await db.users.create_indexes([
        IndexModel([("email", ASCENDING)], unique=True, name="unique_email"),
        IndexModel([("created_at", DESCENDING)], name="users_created_at"),
    ])
    print("users: indexes created")

    # ── documents ────────────────────────────────────────────
    await db.documents.create_indexes([
        IndexModel([("user", ASCENDING)], name="documents_user"),
        IndexModel([("status", ASCENDING)], name="documents_status"),
        IndexModel([("created_at", DESCENDING)], name="documents_created_at"),
    ])
    print("documents: indexes created")

    # ── extracted_dates ───────────────────────────────────────
    await db.extracted_dates.create_indexes([
        IndexModel([("user", ASCENDING)], name="extracted_dates_user"),
        IndexModel([("document", ASCENDING)], name="extracted_dates_document"),
        IndexModel([("is_converted", ASCENDING)], name="extracted_dates_converted"),
        IndexModel([("extracted_datetime", ASCENDING)], name="extracted_dates_datetime"),
    ])
    print("extracted_dates: indexes created")

    # ── calendar_events ───────────────────────────────────────
    await db.calendar_events.create_indexes([
        IndexModel([("user", ASCENDING)], name="calendar_events_user"),
        IndexModel([("is_synced", ASCENDING)], name="calendar_events_synced"),
        IndexModel([("google_event_id", ASCENDING)], name="calendar_events_google_id"),
        IndexModel([("start_datetime", ASCENDING)], name="calendar_events_start"),
    ])
    print("calendar_events: indexes created")

    # ── blacklisted_tokens ────────────────────────────────────
    # TTL index: MongoDB auto-deletes documents once expires_at is reached
    await db.blacklisted_tokens.create_indexes([
        IndexModel([("expires_at", ASCENDING)], expireAfterSeconds=0, name="blacklisted_tokens_ttl"),
        IndexModel([("token", ASCENDING)], name="blacklisted_tokens_token"),
    ])
    print("blacklisted_tokens: indexes created")

    client.close()
    print("\nAll indexes created successfully.")


if __name__ == "__main__":
    asyncio.run(run())
