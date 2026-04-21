import os
from dotenv import load_dotenv
from motor.motor_asyncio import AsyncIOMotorClient
from beanie import init_beanie

from db.models.user import User
from db.models.document import Document
from db.models.extracted_date import ExtractedDate
from db.models.calendar_event import CalendarEvent
from db.models.blacklisted_token import BlacklistedToken
from db.models.chat_message import ChatMessage

load_dotenv()

# Reusable client — do not create a new one per request
_client: AsyncIOMotorClient = None


async def connect_db() -> AsyncIOMotorClient:
    """Initialize connection pool and Beanie ODM."""
    global _client

    _client = AsyncIOMotorClient(
        os.getenv("MONGODB_URI"),
        maxPoolSize=10,   # max concurrent connections
        minPoolSize=2,    # keep 2 connections warm at all times
        serverSelectionTimeoutMS=5000,
        tlsAllowInvalidCertificates=True,
    )

    await init_beanie(
        database=_client.scheduly,
        document_models=[User, Document, ExtractedDate, CalendarEvent, BlacklistedToken, ChatMessage],
    )

    print("Connected to MongoDB (pool: min=2, max=10)")
    return _client


async def close_db():
    """Close the connection pool on shutdown."""
    global _client
    if _client:
        _client.close()
        print("MongoDB connection closed")


def get_client() -> AsyncIOMotorClient:
    """Return the shared client instance."""
    return _client
