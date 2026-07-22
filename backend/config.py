import os
import secrets
from pathlib import Path

from dotenv import load_dotenv

BASE_DIR = Path(__file__).resolve().parent
ROOT_DIR = BASE_DIR.parent

# Load a .env file if present (local dev). In production, real
# environment variables set by the host/container take priority.
load_dotenv(ROOT_DIR / ".env")


def _get_bool(name: str, default: bool) -> bool:
    value = os.getenv(name)
    if value is None:
        return default
    return value.strip().lower() in ("1", "true", "yes", "on")


# --------------------------------------------------
# ML Model
# --------------------------------------------------

MODEL_DIR = BASE_DIR / "models"
MODEL_PATH = MODEL_DIR / "aqi_model.pkl"
FEATURE_PATH = MODEL_DIR / "feature_names.json"

API_TITLE = "Urban Air Quality Intelligence API"
API_VERSION = "1.0.0"


# --------------------------------------------------
# Environment
# --------------------------------------------------

ENVIRONMENT = os.getenv("ENVIRONMENT", "development")
IS_PRODUCTION = ENVIRONMENT.lower() == "production"


# --------------------------------------------------
# Database
# --------------------------------------------------

# Defaults to a local SQLite file so the project runs out of the box.
# For production, set DATABASE_URL (e.g. a managed Postgres instance):
#   postgresql+psycopg2://user:password@host:5432/dbname
DATABASE_URL = os.getenv(
    "DATABASE_URL",
    f"sqlite:///{ROOT_DIR / 'urban_aqi.db'}"
)


# --------------------------------------------------
# Auth / JWT
# --------------------------------------------------

# In production this MUST be set explicitly via an environment
# variable (a fresh random key is generated on every restart
# otherwise, which would invalidate all existing sessions and,
# more importantly, must never be left to chance in production).
_env_secret = os.getenv("SECRET_KEY")

if not _env_secret and IS_PRODUCTION:
    raise RuntimeError(
        "SECRET_KEY environment variable must be set in production. "
        "Generate one with: python -c \"import secrets; print(secrets.token_hex(32))\""
    )

SECRET_KEY = _env_secret or secrets.token_hex(32)
JWT_ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = int(os.getenv("ACCESS_TOKEN_EXPIRE_MINUTES", "60"))


# --------------------------------------------------
# Admin bootstrap
# --------------------------------------------------

# Admin accounts are never publicly self-service. To create one, the
# signup request must include this code as `admin_code`. Set it via
# environment variable in real deployments; if unset, admin signup is
# disabled entirely (an admin must be created directly in the database).
ADMIN_SIGNUP_CODE = os.getenv("ADMIN_SIGNUP_CODE")


# --------------------------------------------------
# CORS
# --------------------------------------------------

_default_origins = "http://localhost:5173,http://127.0.0.1:5173"
CORS_ORIGINS = [
    origin.strip()
    for origin in os.getenv("CORS_ORIGINS", _default_origins).split(",")
    if origin.strip()
]


# --------------------------------------------------
# Rate limiting (login attempts)
# --------------------------------------------------

LOGIN_RATE_LIMIT_ATTEMPTS = int(os.getenv("LOGIN_RATE_LIMIT_ATTEMPTS", "5"))
LOGIN_RATE_LIMIT_WINDOW_SECONDS = int(os.getenv("LOGIN_RATE_LIMIT_WINDOW_SECONDS", "300"))
