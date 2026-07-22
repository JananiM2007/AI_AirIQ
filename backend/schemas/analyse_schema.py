"""
Analyse API Schemas
"""

from pydantic import BaseModel, Field
from typing import List


class AnalyseRequest(BaseModel):
    city: str
    station: str
    features: List[float] = Field(
        ...,
        min_length=76,
        max_length=76
    )

class SourceContribution(BaseModel):
    source: str
    contribution: float
    percentage: float
    impact: str


class AnalyseResponse(BaseModel):
    predicted_aqi: float
    category: str

    source_contribution: List[SourceContribution]

    primary_source: str
    model_confidence: str
    peak_pollution_time: str
    recommended_action: str