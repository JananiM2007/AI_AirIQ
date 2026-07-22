"""
Database engine and session management.

Uses SQLite by default (zero external setup, works out of the box)
but is driven entirely by the DATABASE_URL environment variable, so
swapping in Postgres/MySQL for production is a one-line config change
with no code changes required.
"""

from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, declarative_base

from backend.config import DATABASE_URL

connect_args = {}
if DATABASE_URL.startswith("sqlite"):
    # Needed for SQLite when accessed from multiple threads (FastAPI
    # runs each request in a thread pool for sync endpoints).
    connect_args = {"check_same_thread": False}

engine = create_engine(DATABASE_URL, connect_args=connect_args)

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

Base = declarative_base()


def get_db():
    """FastAPI dependency that yields a DB session and always closes it."""
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def init_db():
    """Create all tables that don't exist yet. Safe to call on every startup."""
    from backend.database import models  # noqa: F401 (ensures models are registered)
    Base.metadata.create_all(bind=engine)
