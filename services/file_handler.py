"""
File upload service: validation, storage, and text extraction.
Supports PDF, DOCX, and TXT formats up to 10 MB.
"""

import uuid
from pathlib import Path
from fastapi import UploadFile, HTTPException

ALLOWED_EXTENSIONS = {".pdf", ".docx", ".txt"}
MAX_FILE_SIZE = 25 * 1024 * 1024  # 25 MB
UPLOAD_DIR = Path("uploads")


def _ext(filename: str) -> str:
    return Path(filename).suffix.lower()


def _safe_filename(original: str) -> str:
    """Generate a UUID-based filename keeping the original extension."""
    return f"{uuid.uuid4().hex}{_ext(original)}"


async def save_upload(file: UploadFile, user_id: str, doc_id: str) -> tuple[Path, str]:
    """
    Validate, size-check, and save an uploaded file.

    Returns:
        (file_path, extension)  e.g. (Path("uploads/abc/def/xyz.pdf"), ".pdf")

    Raises:
        HTTPException 400 — unsupported file type
        HTTPException 413 — file exceeds 10 MB
    """
    ext = _ext(file.filename or "")
    if ext not in ALLOWED_EXTENSIONS:
        raise HTTPException(
            status_code=400,
            detail=f"Unsupported file type '{ext}'. Allowed: PDF, DOCX, TXT",
        )

    content = await file.read()

    if len(content) > MAX_FILE_SIZE:
        raise HTTPException(
            status_code=413,
            detail=f"File too large ({len(content) // 1024} KB). Maximum allowed is 10 MB.",
        )

    dest_dir = UPLOAD_DIR / user_id / doc_id
    dest_dir.mkdir(parents=True, exist_ok=True)

    dest = dest_dir / _safe_filename(file.filename)
    dest.write_bytes(content)

    return dest, ext


def extract_text(file_path: Path, ext: str) -> str:
    """
    Extract plain text from a saved file.

    Supports:
        .txt  — read directly
        .pdf  — extract via pypdf
        .docx — extract via python-docx
    """
    if ext == ".txt":
        return file_path.read_text(encoding="utf-8", errors="ignore")

    if ext == ".pdf":
        try:
            import pypdf
            reader = pypdf.PdfReader(str(file_path))
            pages = [page.extract_text() or "" for page in reader.pages]
            return "\n".join(pages).strip()
        except Exception as e:
            raise HTTPException(status_code=422, detail=f"Could not read PDF: {e}")

    if ext == ".docx":
        try:
            from docx import Document as DocxDocument
            doc = DocxDocument(str(file_path))
            return "\n".join(p.text for p in doc.paragraphs).strip()
        except Exception as e:
            raise HTTPException(status_code=422, detail=f"Could not read DOCX: {e}")

    return ""
