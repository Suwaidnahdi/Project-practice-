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


class ExtractedDateUpdate(BaseModel):
    label: Optional[str] = None
    extracted_datetime: Optional[datetime] = None


@router.patch("/extracted/{date_id}", response_model=ExtractedDateResponse)
async def update_extracted_date(
    date_id: PydanticObjectId,
    data: ExtractedDateUpdate,
    current_user: User = Depends(get_current_user),
):
    """Update an extracted date's title or datetime before confirming it."""
    extracted = await ExtractedDate.get(date_id)
    if not extracted or extracted.user.ref.id != current_user.id:
        raise HTTPException(status_code=404, detail="Extracted date not found")

    if data.label is not None:
        extracted.label = data.label
    if data.extracted_datetime is not None:
        extracted.extracted_datetime = data.extracted_datetime

    await extracted.save()
    return ExtractedDateResponse(
        id=str(extracted.id),
        extracted_datetime=extracted.extracted_datetime,
        context=extracted.context,
        label=extracted.label,
        confidence=extracted.confidence,
        is_converted=extracted.is_converted,
    )


@router.delete("/extracted/{date_id}", status_code=204)
async def skip_extracted_date(date_id: PydanticObjectId, current_user: User = Depends(get_current_user)):
    """Mark an extracted date as skipped (delete it)."""
    extracted = await ExtractedDate.get(date_id)
    if not extracted or extracted.user.ref.id != current_user.id:
        raise HTTPException(status_code=404, detail="Extracted date not found")
    await extracted.delete()
