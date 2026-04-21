from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from db.connection import connect_db, close_db
from api.routes import auth, documents, extracted_dates, calendar_events, chat, suggestions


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

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(documents.router)
app.include_router(extracted_dates.router)
app.include_router(calendar_events.router)
app.include_router(chat.router)
app.include_router(suggestions.router)


@app.get("/", tags=["health"])
async def root():
    return {"status": "ok", "message": "Scheduly API is running"}
