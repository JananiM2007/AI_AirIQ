from fastapi import APIRouter

router = APIRouter(
    tags=["Version"]
)


@router.get(
    "/version",
    summary="API Information",
    description="Returns API and model information."
)
def version():

    return {
        "api_version": "1.0.0",
        "model": "Random Forest Regressor",
        "features": 76,
        "status": "Production"
    }