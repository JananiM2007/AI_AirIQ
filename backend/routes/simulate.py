"""
Simulation Route

Allows users to modify selected features
and observe the predicted AQI change.
"""

import numpy as np

from fastapi import APIRouter, HTTPException
from backend.logger import logger

from backend.schemas.simulate_schema import (
    SimulationRequest,
    SimulationResponse,
)

from backend.services.simulation import simulate
from backend.utils.aqi_utils import get_aqi_category

router = APIRouter(tags=["Simulation"])


@router.post(
    "/simulate",
    response_model=SimulationResponse
)
def simulate_aqi(request: SimulationRequest):

    try:

        features = np.array(request.features).reshape(1, -1)

        original_aqi, simulated_aqi = simulate(
            features,
            request.modifications
        )

        difference = simulated_aqi - original_aqi

        if difference < 0:
            impact = "Improved Air Quality"

            recommendation = (
                "The simulated changes reduce AQI. "
                "These mitigation measures are recommended."
            )

        elif difference > 0:
            impact = "Worsened Air Quality"

            recommendation = (
                "The simulated changes increase AQI. "
                "Avoid implementing this scenario."
            )

        else:
            impact = "No Significant Change"

            recommendation = (
                "The simulation has minimal impact on AQI."
            )

        return SimulationResponse(
            original_aqi=round(float(original_aqi), 2),
            simulated_aqi=round(float(simulated_aqi), 2),
            difference=round(float(difference), 2),

            category_before=get_aqi_category(original_aqi),
            category_after=get_aqi_category(simulated_aqi),

            impact=impact,
            recommendation=recommendation
        )
    
    except ValueError as e:

        raise HTTPException(
            status_code=400,
            detail=str(e)
        )

    except Exception:

        logger.exception("Simulation API failed")

        raise HTTPException(
            status_code=500,
            detail="Simulation failed."
        )