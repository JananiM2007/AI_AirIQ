"""
Recommendation API Schemas
"""

from pydantic import BaseModel, Field
from typing import List


class RecommendationRequest(BaseModel):
    features: List[float] = Field(
        ...,
        min_length=76,
        max_length=76
    )


class RecommendationResponse(BaseModel):
    predicted_aqi: float
    category: str
    recommendations: List[str]
    health_tips: List[str]
