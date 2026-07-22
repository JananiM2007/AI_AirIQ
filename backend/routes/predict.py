"""
Prediction API Route
"""

import numpy as np

from fastapi import APIRouter, HTTPException

from backend.utils.aqi_utils import get_aqi_category
from backend.logger import logger

from backend.schemas.predict_schema import (
    PredictionRequest,
    PredictionResponse
)

from backend.services.prediction import predict_aqi

router = APIRouter(
    prefix="/predict",
    tags=["Prediction"]
)



@router.post(
    "",
    response_model=PredictionResponse
)
def predict(request: PredictionRequest):

    try:

        features = np.array(
            request.features
        ).reshape(1, -1)

        print("Feature count:", features.shape)

        prediction = predict_aqi(features)

        category = get_aqi_category(prediction)

        return PredictionResponse(
            predicted_aqi=round(prediction, 2),
            category=category
        )

    except Exception:

        logger.exception("Prediction API failed")

        raise HTTPException(
            status_code=500,
            detail="Unable to predict AQI. Please try again."
        )