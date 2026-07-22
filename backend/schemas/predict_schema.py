"""
Prediction Request Schema
"""

from pydantic import BaseModel, Field
from typing import List


class PredictionRequest(BaseModel):
    """
    Request body for AQI prediction.
    """

    features: List[float] = Field(
        ...,
        min_length=76,
        max_length=76,
        description="Feature vector containing exactly 76 processed features."
    )


class PredictionResponse(BaseModel):
    """
    Response body returned by prediction endpoint.
    """

    predicted_aqi: float
    category: str