from datetime import datetime
from typing import Optional, List
from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel
from beanie import PydanticObjectId

from db.models.document import Document
from db.models.user import User
from api.deps import get_current_user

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


# ── Routes ────────────────────────────────────────────────────────────────────

@router.post("/", response_model=DocumentResponse, status_code=status.HTTP_201_CREATED)
async def create_document(data: DocumentCreate, current_user: User = Depends(get_current_user)):
    """Upload or submit a new document for date extraction."""
    doc = Document(
        user=current_user,
        title=data.title,
        raw_text=data.raw_text,
        file_type=data.file_type,
    )
    await doc.insert()
    return DocumentResponse(id=str(doc.id), title=doc.title, file_type=doc.file_type,
                            status=doc.status, created_at=doc.created_at)


@router.get("/", response_model=List[DocumentResponse])
async def list_documents(current_user: User = Depends(get_current_user)):
    """List all documents belonging to the current user."""
    docs = await Document.find({"user.$id": current_user.id}).to_list()
    return [DocumentResponse(id=str(d.id), title=d.title, file_type=d.file_type,
                             status=d.status, created_at=d.created_at) for d in docs]


@router.get("/{doc_id}", response_model=DocumentResponse)
async def get_document(doc_id: PydanticObjectId, current_user: User = Depends(get_current_user)):
    """Get a single document by ID."""
    doc = await Document.get(doc_id)
    if not doc or doc.user.ref.id != current_user.id:
        raise HTTPException(status_code=404, detail="Document not found")
    return DocumentResponse(id=str(doc.id), title=doc.title, file_type=doc.file_type,
                            status=doc.status, created_at=doc.created_at)


@router.delete("/{doc_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_document(doc_id: PydanticObjectId, current_user: User = Depends(get_current_user)):
    """Delete a document."""
    doc = await Document.get(doc_id)
    if not doc or doc.user.ref.id != current_user.id:
        raise HTTPException(status_code=404, detail="Document not found")
    await doc.delete()
