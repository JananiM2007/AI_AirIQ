from fastapi import APIRouter

router = APIRouter(
    tags=["Health"]
)


@router.get(
    "/health",
    summary="Health Check",
    description="Check whether the API is running."
)
def health():

    return {
        "status": "healthy",
        "model_loaded": True,
        "version": "1.0.0"
    }