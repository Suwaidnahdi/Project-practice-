import os
from datetime import datetime, timedelta
from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.responses import RedirectResponse
from fastapi.security import OAuth2PasswordBearer, OAuth2PasswordRequestForm
from jose import jwt, JWTError
from passlib.context import CryptContext
from pydantic import BaseModel, EmailStr

from db.models.user import User
from db.models.blacklisted_token import BlacklistedToken
from api.deps import get_current_user, oauth2_scheme
from services.google_calendar import get_auth_url, exchange_code

router = APIRouter(prefix="/auth", tags=["auth"])
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")


# ── Schemas ───────────────────────────────────────────────────────────────────

class RegisterRequest(BaseModel):
    email: EmailStr
    password: str
    full_name: str

class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"

class UserResponse(BaseModel):
    id: str
    email: str
    full_name: str
    google_connected: bool


# ── Helpers ───────────────────────────────────────────────────────────────────

def create_token(user_id: str) -> str:
    expire = datetime.utcnow() + timedelta(days=int(os.getenv("JWT_EXPIRE_DAYS", 7)))
    return jwt.encode({"sub": user_id, "exp": expire}, os.getenv("JWT_SECRET"), algorithm="HS256")


# ── Routes ────────────────────────────────────────────────────────────────────

@router.post("/register", response_model=TokenResponse, status_code=status.HTTP_201_CREATED)
async def register(data: RegisterRequest):
    """Create a new user account and return a JWT token."""
    if await User.find_one(User.email == data.email):
        raise HTTPException(status_code=400, detail="Email already registered")

    user = User(
        email=data.email,
        hashed_password=pwd_context.hash(data.password),
        full_name=data.full_name,
    )
    await user.insert()
    return TokenResponse(access_token=create_token(str(user.id)))


@router.post("/login", response_model=TokenResponse)
async def login(form: OAuth2PasswordRequestForm = Depends()):
    """Login with email and password. Returns a JWT token."""
    user = await User.find_one(User.email == form.username)
    if not user or not pwd_context.verify(form.password, user.hashed_password):
        raise HTTPException(status_code=401, detail="Invalid email or password")
    return TokenResponse(access_token=create_token(str(user.id)))


@router.get("/google/connect")
async def google_connect(current_user: User = Depends(get_current_user)):
    """
    Returns the Google OAuth URL. Open this URL in your browser to connect Google Calendar.
    """
    auth_url = get_auth_url(state=str(current_user.id))
    return {"url": auth_url, "instructions": "Open this URL in your browser to connect Google Calendar"}


@router.get("/google/callback")
async def google_callback(code: str, state: str):
    """
    Google redirects here after the user grants access.
    Exchanges the code for tokens and saves them on the user.
    """
    user = await User.get(state)
    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    await exchange_code(code=code, user=user)
    frontend_url = os.getenv("FRONTEND_URL", "http://localhost:3000")
    return RedirectResponse(url=f"{frontend_url}/onboarding/walkthrough")


@router.get("/me", response_model=UserResponse)
async def get_me(current_user: User = Depends(get_current_user)):
    """Return the currently logged-in user's profile."""
    return UserResponse(
        id=str(current_user.id),
        email=current_user.email,
        full_name=current_user.full_name,
        google_connected=current_user.google_tokens is not None,
    )


@router.post("/logout")
async def logout(
    token: str = Depends(oauth2_scheme),
    current_user: User = Depends(get_current_user),
):
    """
    Invalidate the current JWT token.
    The token is blacklisted and rejected on all future requests.
    """
    try:
        payload = jwt.decode(token, os.getenv("JWT_SECRET"), algorithms=["HS256"])
        expires_at = datetime.utcfromtimestamp(payload.get("exp", 0))
    except JWTError:
        expires_at = datetime.utcnow()

    await BlacklistedToken(token=token, expires_at=expires_at).insert()
    return {"message": "Logged out successfully"}
