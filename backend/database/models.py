"""
SQLAlchemy ORM models (persisted user accounts).

Note: this is separate from `backend/models/`, which holds the
trained ML artifacts (aqi_model.pkl, feature_names.json) — that
directory is unrelated to the database layer.
"""

import uuid
import datetime

from sqlalchemy import Column, String, Boolean, DateTime

from backend.database.db import Base


def _uuid():
    return str(uuid.uuid4())


class User(Base):
    __tablename__ = "users"

    id = Column(String, primary_key=True, default=_uuid)

    name = Column(String, nullable=False)
    email = Column(String, unique=True, index=True, nullable=False)

    # Never store plain-text passwords — only the bcrypt hash.
    hashed_password = Column(String, nullable=False)

    # "citizen" or "admin". Admin accounts can only be created by
    # an existing admin (see routes/auth.py) — there is no public
    # "sign up as admin" path.
    role = Column(String, nullable=False, default="citizen")

    city = Column(String, nullable=True)

    is_active = Column(Boolean, default=True)

    created_at = Column(DateTime, default=datetime.datetime.utcnow)
