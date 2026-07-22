"""
Main FastAPI Application
"""

import logging

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from backend.config import CORS_ORIGINS, IS_PRODUCTION, API_TITLE, API_VERSION
from backend.database.db import init_db

from backend.routes.predict import router as predict_router
from backend.routes.analyse import router as analyse_router
from backend.routes.simulate import router as simulate_router
from backend.routes.recommend import router as recommend_router
from backend.routes.health import router as health_router
from backend.routes.version import router as version_router
from backend.routes.data import router as data_router
from backend.routes.auth import router as auth_router

logger = logging.getLogger("urban_aqi")
logging.basicConfig(level=logging.INFO)

app = FastAPI(
    title=API_TITLE,
    description="Production Backend",
    version=API_VERSION,
    # Hide interactive API docs in production to reduce attack surface.
    docs_url=None if IS_PRODUCTION else "/docs",
    redoc_url=None if IS_PRODUCTION else "/redoc",
    openapi_url=None if IS_PRODUCTION else "/openapi.json",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.middleware("http")
async def add_security_headers(request: Request, call_next):
    response = await call_next(request)
    response.headers["X-Content-Type-Options"] = "nosniff"
    response.headers["X-Frame-Options"] = "DENY"
    response.headers["Referrer-Policy"] = "strict-origin-when-cross-origin"
    return response


@app.exception_handler(Exception)
async def unhandled_exception_handler(request: Request, exc: Exception):
    # Never leak stack traces / internal details to clients.
    logger.exception("Unhandled error on %s %s", request.method, request.url)
    return JSONResponse(
        status_code=500,
        content={"detail": "Internal server error. Please try again later."},
    )


@app.on_event("startup")
def on_startup():
    init_db()


app.include_router(auth_router)
app.include_router(predict_router)
app.include_router(analyse_router)
app.include_router(simulate_router)
app.include_router(recommend_router)
app.include_router(health_router)
app.include_router(version_router)
app.include_router(data_router)


@app.get("/")
def home():
    return {
        "status": "running",
        "service": API_TITLE,
        "version": API_VERSION,
    }
