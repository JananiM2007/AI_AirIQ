"""
Recommendation Service
"""

from backend.services.prediction import predict_aqi
from backend.services.attribution import analyse_prediction
from backend.services.dataset_service import FEATURE_NAMES
from backend.utils.aqi_utils import get_aqi_category


def _get_feature_value(features, feature_name):
    """
    Look up a single named feature's value out of the flattened
    (1, 76) model input array, using its position in FEATURE_NAMES.
    Returns None if the feature isn't present.
    """

    if feature_name not in FEATURE_NAMES:
        return None

    index = FEATURE_NAMES.index(feature_name)
    flat = features.flatten()

    if index >= len(flat):
        return None

    return float(flat[index])


def generate_health_tips(features):
    """
    Personal, pollutant-specific health guidance derived from the
    actual raw pollutant concentrations in this prediction's feature
    vector — not just the overall AQI category. Thresholds follow
    CPCB/WHO general public-health guidance and are intentionally
    general (this is not medical advice).
    """

    tips = []

    pm25 = _get_feature_value(features, "PM2.5_µg_m³")
    pm10 = _get_feature_value(features, "PM10_µg_m³")
    no2 = _get_feature_value(features, "NO2_µg_m³")
    so2 = _get_feature_value(features, "SO2_µg_m³")
    co = _get_feature_value(features, "CO_mg_m³")
    ozone = _get_feature_value(features, "Ozone_µg_m³")

    if pm25 is not None and pm25 > 60:
        tips.append(
            "PM2.5 is elevated — these fine particles penetrate deep into "
            "the lungs. People with asthma, COPD, or heart conditions "
            "should limit outdoor exertion and consider an N95/FFP2 mask outdoors."
        )

    if pm10 is not None and pm10 > 100:
        tips.append(
            "PM10 (coarse dust) is elevated — keep windows closed during "
            "peak hours and rinse eyes/face after being outdoors."
        )

    if no2 is not None and no2 > 80:
        tips.append(
            "NO2 is elevated (typically traffic-related) — people with "
            "asthma or bronchitis may notice more irritation; avoid "
            "exercising directly alongside busy roads."
        )

    if so2 is not None and so2 > 80:
        tips.append(
            "SO2 is elevated — this can irritate the throat and airways, "
            "particularly for people with asthma; limit outdoor time near "
            "industrial areas."
        )

    if co is not None and co > 2:
        tips.append(
            "CO levels are elevated — avoid prolonged exposure near heavy "
            "traffic congestion, especially for pregnant individuals and "
            "those with cardiovascular conditions."
        )

    if ozone is not None and ozone > 100:
        tips.append(
            "Ground-level ozone is elevated — this tends to peak in "
            "afternoon heat; shift outdoor exercise to early morning or "
            "evening."
        )

    if not tips:
        tips.append(
            "No individual pollutant is at a concerning level right now — "
            "conditions are reasonable for normal outdoor activity."
        )

    return tips


def generate_recommendations(features):
    """
    Generate recommendations based on
    AQI prediction and SHAP attribution.
    """

    predicted_aqi = predict_aqi(features)

    category = get_aqi_category(predicted_aqi)

    attribution = analyse_prediction(features)

    health_tips = generate_health_tips(features)

    recommendations = []

    recommendations.append(

        f"Current AQI is {round(predicted_aqi,2)} "
        f"({category})."

    )

    top_source = attribution.iloc[0]["Source"]
    top_percentage = round(
        float(attribution.iloc[0]["Percentage"]),
        2
    )

    if top_source == "Industrial Emissions":
        recommendations.extend([

            "=== Pollution Control Board ===",

            "Increase continuous emission monitoring.",

            "Conduct surprise inspections.",

            "Ensure pollution-control equipment is operational.",

            "",

            "=== Industries ===",

            "Reduce stack emissions during peak pollution hours.",

            "Switch to cleaner fuels where feasible."

        ])
        recommendations.append(

            f"{top_source} contributes approximately "
            f"{top_percentage}% of today's predicted AQI."

        )

    elif top_source == "Traffic":
        recommendations.extend([

            "=== City Administration ===",

            "Increase metro and bus frequency by approximately 15% during peak traffic periods.",

            "Synchronize traffic signals to reduce congestion.",

            "Restrict heavy-duty vehicles between 8 AM and 11 AM.",

            "",

            "=== Citizens ===",

            "Use public transport whenever possible.",

            "Encourage carpooling.",

            "Prefer electric vehicles for daily commuting."

        ])

    elif top_source == "Green Cover":
        recommendations.extend([

            "=== Urban Planning Department ===",

            "Develop additional urban green belts.",

            "Increase roadside plantation.",

            "Protect existing parks.",

            "",

            "=== Citizens ===",

            "Participate in local plantation drives.",

            "Promote rooftop and vertical gardens."

        ])

    elif top_source == "Weather":
        recommendations.extend([

            "Issue AQI health advisories for sensitive groups.",

            "Increase dust suppression measures on major roads.",

            "Enhance AQI monitoring during stagnant weather conditions.",

            "Encourage mask usage and reduced outdoor activity during severe pollution."

        ])

    else:
        recommendations.append(
            "Continue monitoring AQI trends and update mitigation strategies based on future predictions."
        )

    # Category-specific recommendations

    if category == "Good":

        recommendations.append(
            "Maintain existing pollution control measures and continue regular environmental monitoring."
        )

    elif category == "Satisfactory":

        recommendations.append(
            "Promote public awareness campaigns to preserve current air quality."
        )

    elif category == "Moderate":

        recommendations.append(
            "Advise children, elderly citizens, and people with respiratory illnesses to reduce prolonged outdoor exposure."
        )

    elif category == "Poor":

        recommendations.extend([
            "Increase roadside water sprinkling to suppress dust.",
            "Strengthen emission monitoring across major pollution sources."
        ])
        recommendations.extend([
            "",
            "=== Public Health Advisory ===",
            "Sensitive groups should reduce prolonged outdoor exposure.",
            "Wear a mask if spending extended time outdoors."
        ])


    elif category == "Very Poor":

        recommendations.extend([
            "Limit outdoor physical activities.",
            "Restrict construction activities generating excessive dust.",
            "Increase inspection of industrial emission standards."
        ])

        recommendations.extend([
            "",
            "=== Public Health Advisory ===",
            "Avoid strenuous outdoor activities.",
            "Wear an N95 mask outdoors.",
            "Children and elderly should stay indoors whenever possible."
        ])

    elif category == "Severe":

        recommendations.extend([
            "Consider temporary closure of high-emission industries.",
            "Restrict non-essential vehicle movement.",
            "Issue public health emergency advisories.",
            "Recommend work-from-home for non-essential services."
        ])

        recommendations.extend([
            "",
            "=== Public Health Advisory ===",
            "Avoid outdoor exercise.",
            "Wear N95 masks outdoors.",
            "Keep windows closed if possible.",
            "Children, elderly citizens, and people with respiratory illnesses should remain indoors.",
            "Follow government AQI advisories."
        ])

    return predicted_aqi, category, attribution, recommendations, health_tips