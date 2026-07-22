"""
Analyse Route

Returns:
- Predicted AQI
- AQI Category
- SHAP-based source attribution
"""

from fastapi import APIRouter, HTTPException
from backend.logger import logger
import numpy as np

from backend.schemas.analyse_schema import (
    AnalyseRequest,
    AnalyseResponse,
    SourceContribution
)

from backend.services.prediction import predict_aqi
from backend.services.attribution import analyse_prediction
from backend.utils.aqi_utils import get_aqi_category
from backend.services.prediction import predict_aqi
from backend.services.attribution import analyse_prediction
from backend.services.dataset_service import get_peak_pollution_time

router = APIRouter(tags=["Analysis"])


@router.post(
    "/analyse",
    response_model=AnalyseResponse
)
def analyse(request: AnalyseRequest):

    try:

        # Convert input list into numpy array
        features = np.array(request.features).reshape(1,-1)

        # Predict AQI
        predicted_aqi = predict_aqi(features)

        # AQI Category
        category = get_aqi_category(predicted_aqi)

        # Source Attribution
        attribution_df = analyse_prediction(features)

        source_contribution = []

        for _, row in attribution_df.iterrows():

            source_contribution.append(

                SourceContribution(
                    source=row["Source"],
                    contribution=round(float(row["Contribution"]), 4),
                    percentage=round(float(row["Percentage"]), 2),
                    impact=(
                        "Increase AQI"
                        if row["Contribution"] > 0
                        else "Decrease AQI"
                    )
                )

            )
        # -------------------------------
        # Environmental Insights
        # -------------------------------

        # -------------------------------
        # Environmental Insights
        # -------------------------------

        # Find the dominant source
        top_source = max(
            source_contribution,
            key=lambda x: x.percentage
        )

        confidence = round(top_source.percentage)

        # Default values
        primary_source = top_source.source
        peak_pollution_time = "Varies"
        recommended_action = "Follow standard pollution control measures."

        # Dynamic insights
        if "Traffic" in top_source.source:

            primary_source = "Heavy Traffic"

            peak_pollution_time = get_peak_pollution_time(
    request.city,
    request.station
)

            recommended_action = (
                "Reduce private vehicle usage, encourage public transport, "
                "and avoid unnecessary travel during peak hours."
            )

        elif "Industrial" in top_source.source:

            primary_source = "Industrial Emissions"

            peak_pollution_time = get_peak_pollution_time(
                request.city,
    request.station
            )

            recommended_action = (
                "Reduce industrial emissions, monitor stack emissions, "
                "and ensure pollution-control equipment is operating efficiently."
            )

        elif "Construction" in top_source.source:

            primary_source = "Construction Dust"

            peak_pollution_time = get_peak_pollution_time(
            request.city,
    request.station
            )

            recommended_action = (
                "Sprinkle water at construction sites, cover transported materials, "
                "and minimize dust generation."
            )

        elif "Green" in top_source.source:

            primary_source = "Low Green Cover"

            peak_pollution_time = get_peak_pollution_time(
                request.city,
    request.station
            )
            recommended_action = (
                "Increase tree plantation, develop green belts, "
                "and protect existing vegetation."
            )

        elif "Weather" in top_source.source:

            primary_source = "Unfavourable Weather Conditions"

            peak_pollution_time = get_peak_pollution_time(
                request.city,
    request.station
            )

            recommended_action = (
                "Monitor weather conditions, limit outdoor activities "
                "during poor dispersion periods."
            )

        elif "Satellite" in top_source.source:

            primary_source = "Regional Pollution"

            peak_pollution_time = get_peak_pollution_time(
                request.city,
    request.station
            )

            recommended_action = (
                "Monitor regional pollution transport and issue public advisories."
            )

        else:

            primary_source = top_source.source

            peak_pollution_time = get_peak_pollution_time(
                request.city,
    request.station
            )

            recommended_action = (
                "Continue monitoring air quality and follow environmental guidelines."
            )

        model_confidence = f"{confidence}%"

        return AnalyseResponse(
            predicted_aqi=round(float(predicted_aqi), 2),
            category=category,
            source_contribution=source_contribution,
            primary_source=primary_source,
            model_confidence=model_confidence,
            peak_pollution_time=peak_pollution_time,
            recommended_action=recommended_action
        )

    except Exception:

        logger.exception("Analysis API failed")

        raise HTTPException(
            status_code=500,
            detail="Unable to analyse AQI. Please try again."
        )