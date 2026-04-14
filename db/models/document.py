from datetime import datetime
from typing import Optional
from beanie import Document as BeanieDocument, Link
from pydantic import Field
from db.models.user import User


class Document(BeanieDocument):
    """
    A file or text submitted by a user.
    After processing, extracted dates are stored in the ExtractedDate collection.
    """
    user: Link[User]
    title: str
    file_path: Optional[str] = None      # path/URL if file was uploaded
    raw_text: Optional[str] = None       # plain text content
    file_type: str = "text"              # e.g. "pdf", "docx", "text"
    status: str = "pending"              # pending | processing | done | failed
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)

    class Settings:
        name = "documents"
