"""
Simulation API Schemas
"""

from pydantic import BaseModel, Field
from typing import List, Dict


class SimulationRequest(BaseModel):
    features: List[float] = Field(
        ...,
        min_length=76,
        max_length=76
    )

    modifications: Dict[str, float]


class SimulationResponse(BaseModel):
    original_aqi: float
    simulated_aqi: float
    difference: float
    category_before: str
    category_after: str

    impact: str
    recommendation: str