import asyncio
from datetime import datetime, timedelta
from typing import Optional, List
from fastapi import APIRouter, Depends, HTTPException, status, UploadFile, File, Form
from pydantic import BaseModel
from beanie import PydanticObjectId

from db.models.document import Document
from db.models.extracted_date import ExtractedDate
from db.models.calendar_event import CalendarEvent
from db.models.user import User
from api.deps import get_current_user
from services.date_extractor import extract_dates
from services.file_handler import save_upload, extract_text
from services.google_calendar import create_event

router = APIRouter(prefix="/documents", tags=["documents"])


# ── Schemas ───────────────────────────────────────────────────────────────────

class DocumentCreate(BaseModel):
    title: str
    raw_text: Optional[str] = None
    file_type: str = "text"

class DocumentResponse(BaseModel):
    id: str
    title: str
    file_type: str
    status: str
    created_at: datetime
    file_path: Optional[str] = None


# ── Routes ────────────────────────────────────────────────────────────────────

@router.post("/", response_model=DocumentResponse, status_code=status.HTTP_201_CREATED)
async def create_document(data: DocumentCreate, current_user: User = Depends(get_current_user)):
    """Upload or submit a new document. AI date extraction runs automatically in the background."""
    doc = Document(
        user=current_user,
        title=data.title,
        raw_text=data.raw_text,
        file_type=data.file_type,
        status="processing",
    )
    await doc.insert()

    # Kick off extraction in the background so the response is immediate
    if data.raw_text:
        asyncio.create_task(_run_extraction(doc, current_user))

    return DocumentResponse(id=str(doc.id), title=doc.title, file_type=doc.file_type,
                            status=doc.status, created_at=doc.created_at,
                            file_path=doc.file_path)


@router.post("/upload", response_model=DocumentResponse, status_code=status.HTTP_201_CREATED)
async def upload_document(
    file: UploadFile = File(..., description="PDF, DOCX, or TXT file (max 10 MB)"),
    title: Optional[str] = Form(None),
    current_user: User = Depends(get_current_user),
):
    """
    Upload a PDF, DOCX, or TXT file.
    Text is extracted automatically and AI date extraction runs in the background.
    Poll GET /documents/{id} to track status: processing → done | failed.
    """
    doc = Document(
        user=current_user,
        title=title or file.filename,
        file_type=(file.filename or "").rsplit(".", 1)[-1].lower(),
        status="processing",
    )
    await doc.insert()

    try:
        file_path, ext = await save_upload(file, str(current_user.id), str(doc.id))
        raw_text = extract_text(file_path, ext)
    except HTTPException:
        doc.status = "failed"
        await doc.save()
        raise

    doc.file_path = str(file_path)
    doc.raw_text = raw_text
    await doc.save()

    if raw_text:
        asyncio.create_task(_run_extraction(doc, current_user))

    return DocumentResponse(id=str(doc.id), title=doc.title, file_type=doc.file_type,
                            status=doc.status, created_at=doc.created_at,
                            file_path=doc.file_path)


async def _run_extraction(doc: Document, user: User) -> None:
    """Background task: extract dates with Claude and save them to extracted_dates."""
    try:
        events = await extract_dates(doc.raw_text)

        for event in events:
            try:
                dt = datetime.fromisoformat(event["normalized_datetime"])
            except (ValueError, KeyError):
                continue

            await ExtractedDate(
                user=user,
                document=doc,
                extracted_datetime=dt,
                context=event.get("original_text"),
                confidence=float(event.get("confidence", 1.0)),
            ).insert()

        doc.status = "done"
    except Exception as exc:
        print(f"[date_extractor] Extraction failed for doc {doc.id}: {exc}")
        doc.status = "failed"

    await doc.save()


@router.get("/", response_model=List[DocumentResponse])
async def list_documents(current_user: User = Depends(get_current_user)):
    """List all documents belonging to the current user."""
    docs = await Document.find({"user.$id": current_user.id}).to_list()
    return [DocumentResponse(id=str(d.id), title=d.title, file_type=d.file_type,
                             status=d.status, created_at=d.created_at,
                             file_path=d.file_path) for d in docs]


@router.get("/{doc_id}", response_model=DocumentResponse)
async def get_document(doc_id: PydanticObjectId, current_user: User = Depends(get_current_user)):
    """Get a single document by ID."""
    doc = await Document.get(doc_id)
    if not doc or doc.user.ref.id != current_user.id:
        raise HTTPException(status_code=404, detail="Document not found")
    return DocumentResponse(id=str(doc.id), title=doc.title, file_type=doc.file_type,
                            status=doc.status, created_at=doc.created_at,
                            file_path=doc.file_path)


@router.delete("/{doc_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_document(doc_id: PydanticObjectId, current_user: User = Depends(get_current_user)):
    """Delete a document."""
    doc = await Document.get(doc_id)
    if not doc or doc.user.ref.id != current_user.id:
        raise HTTPException(status_code=404, detail="Document not found")
    await doc.delete()


class SyncResult(BaseModel):
    synced: int
    skipped: int
    failed: int
    events: List[str]  # Google Calendar event IDs


@router.post("/{doc_id}/sync-to-calendar", response_model=SyncResult)
async def sync_document_to_calendar(
    doc_id: PydanticObjectId,
    current_user: User = Depends(get_current_user),
):
    """
    Convert all extracted dates from a document into Google Calendar events.

    - Creates a CalendarEvent for each extracted date not yet converted
    - Syncs each event to Google Calendar immediately
    - Marks each ExtractedDate as is_converted = True
    - Requires Google Calendar to be connected (/auth/google/connect)
    """
    if not current_user.google_tokens:
        raise HTTPException(
            status_code=400,
            detail="Google Calendar not connected. Visit /auth/google/connect first.",
        )

    doc = await Document.get(doc_id)
    if not doc or doc.user.ref.id != current_user.id:
        raise HTTPException(status_code=404, detail="Document not found")

    if doc.status != "done":
        raise HTTPException(
            status_code=400,
            detail=f"Document is still '{doc.status}'. Wait for extraction to complete before syncing.",
        )

    dates = await ExtractedDate.find({
        "document.$id": doc_id,
        "is_converted": False,
    }).to_list()

    if not dates:
        raise HTTPException(status_code=404, detail="No unsynced extracted dates found for this document.")

    synced, skipped, failed = 0, 0, 0
    google_event_ids = []

    for extracted in dates:
        try:
            event = CalendarEvent(
                user=current_user,
                extracted_date=extracted,
                title=extracted.label or extracted.context or "Scheduly Event",
                start_datetime=extracted.extracted_datetime,
                end_datetime=extracted.extracted_datetime + timedelta(hours=1),
            )
            await event.insert()

            event = await create_event(current_user, event)
            google_event_ids.append(event.google_event_id)

            extracted.is_converted = True
            await extracted.save()

            synced += 1
        except Exception as exc:
            print(f"[sync] Failed to sync extracted date {extracted.id}: {exc}")
            failed += 1

    return SyncResult(synced=synced, skipped=skipped, failed=failed, events=google_event_ids)
