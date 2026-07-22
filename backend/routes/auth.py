"""
Authentication routes: signup, login, current-user lookup.
"""

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from backend.database.db import get_db
from backend.database.models import User
from backend.auth.security import hash_password, verify_password, create_access_token
from backend.auth.dependencies import (
    get_current_user,
    check_login_rate_limit,
    record_login_attempt,
    clear_login_attempts,
)
from backend.schemas.auth_schema import (
    SignupRequest,
    LoginRequest,
    TokenResponse,
    UserResponse,
)
from backend.config import ADMIN_SIGNUP_CODE

router = APIRouter(prefix="/auth", tags=["Authentication"])


@router.post("/signup", response_model=TokenResponse, status_code=status.HTTP_201_CREATED)
def signup(payload: SignupRequest, db: Session = Depends(get_db)):

    existing = db.query(User).filter(User.email == payload.email.lower()).first()

    if existing:
        # Deliberately generic message — don't confirm whether an
        # account exists for a given email to unauthenticated callers.
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Unable to create account with the provided details."
        )

    role = payload.role

    if role == "admin":
        if not ADMIN_SIGNUP_CODE or payload.admin_code != ADMIN_SIGNUP_CODE:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Invalid administrator signup code."
            )

    user = User(
        name=payload.name.strip(),
        email=payload.email.lower(),
        hashed_password=hash_password(payload.password),
        role=role,
        city=payload.city,
    )

    db.add(user)
    db.commit()
    db.refresh(user)

    token = create_access_token(user.id, user.email, user.role)

    return TokenResponse(access_token=token, user=UserResponse.model_validate(user))


@router.post("/login", response_model=TokenResponse)
def login(payload: LoginRequest, db: Session = Depends(get_db)):

    identifier = payload.email.lower()
    check_login_rate_limit(identifier)

    user = db.query(User).filter(User.email == identifier).first()

    if not user or not verify_password(payload.password, user.hashed_password):
        record_login_attempt(identifier)
        # Same message whether the email doesn't exist or the
        # password is wrong — avoids leaking which emails are registered.
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password."
        )

    if not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="This account has been deactivated."
        )

    clear_login_attempts(identifier)

    token = create_access_token(user.id, user.email, user.role)

    return TokenResponse(access_token=token, user=UserResponse.model_validate(user))


@router.get("/me", response_model=UserResponse)
def get_me(current_user: User = Depends(get_current_user)):
    return UserResponse.model_validate(current_user)
