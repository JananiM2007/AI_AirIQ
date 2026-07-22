"""
FastAPI dependencies for authentication and authorization.
"""

import time
import collections

import jwt
from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from sqlalchemy.orm import Session

from backend.database.db import get_db
from backend.database.models import User
from backend.auth.security import decode_access_token
from backend.config import LOGIN_RATE_LIMIT_ATTEMPTS, LOGIN_RATE_LIMIT_WINDOW_SECONDS

bearer_scheme = HTTPBearer(auto_error=False)


def get_current_user(
    credentials: HTTPAuthorizationCredentials = Depends(bearer_scheme),
    db: Session = Depends(get_db),
) -> User:

    if credentials is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Not authenticated"
        )

    try:
        payload = decode_access_token(credentials.credentials)
    except jwt.ExpiredSignatureError:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Session expired. Please log in again."
        )
    except jwt.PyJWTError:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid authentication token."
        )

    user = db.query(User).filter(User.id == payload.get("sub")).first()

    if user is None or not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="User no longer exists or is inactive."
        )

    return user


def require_admin(user: User = Depends(get_current_user)) -> User:
    if user.role != "admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Administrator access required."
        )
    return user


# --------------------------------------------------
# Minimal in-memory brute-force protection for login.
#
# Not a substitute for infra-level protection (WAF / API gateway
# rate limiting) in a real production deployment, and it resets on
# restart / doesn't share state across multiple server processes —
# but it stops naive password-guessing scripts at the app layer
# with zero extra infrastructure.
# --------------------------------------------------

_login_attempts = collections.defaultdict(list)


def check_login_rate_limit(identifier: str):
    now = time.time()
    window_start = now - LOGIN_RATE_LIMIT_WINDOW_SECONDS

    attempts = [t for t in _login_attempts[identifier] if t > window_start]
    _login_attempts[identifier] = attempts

    if len(attempts) >= LOGIN_RATE_LIMIT_ATTEMPTS:
        raise HTTPException(
            status_code=status.HTTP_429_TOO_MANY_REQUESTS,
            detail="Too many login attempts. Please try again in a few minutes."
        )


def record_login_attempt(identifier: str):
    _login_attempts[identifier].append(time.time())


def clear_login_attempts(identifier: str):
    _login_attempts[identifier] = []
