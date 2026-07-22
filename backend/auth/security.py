"""
Password hashing and JWT issuing/verification.

Security choices:
  - Passwords are hashed with bcrypt (via passlib) — a slow, salted,
    industry-standard hash designed specifically to resist brute
    force and rainbow-table attacks. Plain-text passwords are never
    stored or logged.
  - Sessions are short-lived signed JWTs (default 60 minutes) rather
    than server-side sessions, so no session store is required.
  - The JWT payload only ever contains the user id, email, and role
    — never the password hash.
"""

import datetime

import jwt
from passlib.context import CryptContext

from backend.config import SECRET_KEY, JWT_ALGORITHM, ACCESS_TOKEN_EXPIRE_MINUTES

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")


def hash_password(password: str) -> str:
    return pwd_context.hash(password)


def verify_password(plain_password: str, hashed_password: str) -> bool:
    return pwd_context.verify(plain_password, hashed_password)


def create_access_token(user_id: str, email: str, role: str) -> str:
    expire = datetime.datetime.utcnow() + datetime.timedelta(
        minutes=ACCESS_TOKEN_EXPIRE_MINUTES
    )

    payload = {
        "sub": user_id,
        "email": email,
        "role": role,
        "exp": expire,
        "iat": datetime.datetime.utcnow(),
    }

    return jwt.encode(payload, SECRET_KEY, algorithm=JWT_ALGORITHM)


def decode_access_token(token: str) -> dict:
    """Raises jwt.PyJWTError (or subclasses) if the token is invalid/expired."""
    return jwt.decode(token, SECRET_KEY, algorithms=[JWT_ALGORITHM])
