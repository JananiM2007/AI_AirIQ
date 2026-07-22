"""
Recommendation Route

Generates recommendations based on
AQI prediction and SHAP source attribution.
"""

import numpy as np

from fastapi import APIRouter, HTTPException
from backend.logger import logger

from backend.schemas.recommend_schema import (
    RecommendationRequest,
    RecommendationResponse
)

from backend.services.recommendation import generate_recommendations

router = APIRouter(tags=["Recommendation"])


@router.post(
    "/recommend",
    response_model=RecommendationResponse
)
def recommend(request: RecommendationRequest):

    try:

        features = np.array(request.features).reshape(1, -1)

        predicted_aqi, category, attribution, recommendations, health_tips = (
            generate_recommendations(features)
        )

        return RecommendationResponse(
            predicted_aqi=round(float(predicted_aqi), 2),
            category=category,
            recommendations=recommendations,
            health_tips=health_tips
        )

    except Exception as e:

        logger.exception("Recommendation API failed")

        raise HTTPException(
            status_code=500,
            detail="Unable to generate recommendations."
        )
