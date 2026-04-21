from contextlib import asynccontextmanager
from fastapi import FastAPI
from db.connection import connect_db, close_db
from api.routes import auth, documents, extracted_dates, calendar_events, chat


@asynccontextmanager
async def lifespan(app: FastAPI):
    await connect_db()
    yield
    await close_db()


app = FastAPI(
    title="Scheduly API",
    description="AI-powered document date extraction and calendar scheduling",
    version="1.0.0",
    lifespan=lifespan,
)

app.include_router(auth.router)
app.include_router(documents.router)
app.include_router(extracted_dates.router)
app.include_router(calendar_events.router)
app.include_router(chat.router)


@app.get("/", tags=["health"])
async def root():
    return {"status": "ok", "message": "Scheduly API is running"}
