from datetime import datetime
from typing import Optional, List
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from beanie import PydanticObjectId

from db.models.extracted_date import ExtractedDate
from db.models.document import Document
from db.models.user import User
from api.deps import get_current_user

router = APIRouter(tags=["extracted dates"])


# ── Schemas ───────────────────────────────────────────────────────────────────

class ExtractedDateResponse(BaseModel):
    id: str
    extracted_datetime: datetime
    context: Optional[str]
    label: Optional[str]
    confidence: float
    is_converted: bool


# ── Routes ────────────────────────────────────────────────────────────────────

@router.get("/documents/{doc_id}/dates", response_model=List[ExtractedDateResponse])
async def list_extracted_dates(doc_id: PydanticObjectId, current_user: User = Depends(get_current_user)):
    """Return all dates extracted from a document."""
    doc = await Document.get(doc_id)
    if not doc or doc.user.ref.id != current_user.id:
        raise HTTPException(status_code=404, detail="Document not found")

    dates = await ExtractedDate.find({"document.$id": doc_id}).to_list()
    return [
        ExtractedDateResponse(
            id=str(d.id),
            extracted_datetime=d.extracted_datetime,
            context=d.context,
            label=d.label,
            confidence=d.confidence,
            is_converted=d.is_converted,
        )
        for d in dates
    ]
