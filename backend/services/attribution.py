"""
Source Attribution Service

This module:
1. Loads the trained AQI model
2. Loads feature names
3. Creates a SHAP explainer
4. Calculates source-wise contribution percentages
"""

import json

import numpy as np
import pandas as pd
import shap
from backend.services.prediction import model
from backend.config import FEATURE_PATH
from backend.logger import logger

explainer = shap.TreeExplainer(model)

# Load feature names
with open(FEATURE_PATH, "r") as f:
    FEATURE_NAMES = json.load(f)

logger.info("AQI Model Loaded Successfully")

# ============================================================
# Feature Groups
# ============================================================

FEATURE_GROUPS = {

    "Industrial Emissions": [
        "PM2.5_µg_m³",
        "PM10_µg_m³",
        "NO_µg_m³",
        "NO2_µg_m³",
        "NOx_ppb",
        "NH3_µg_m³",
        "SO2_µg_m³",
        "CO_mg_m³",
        "Ozone_µg_m³",
        "Benzene_µg_m³",
        "Toluene_µg_m³",
        "Eth-Benzene_µg_m³",
        "MP-Xylene_µg_m³"
    ],

    "Traffic": [
        "Avg_Current_Speed",
        "Avg_FreeFlow_Speed",
        "Avg_Current_Travel_Time",
        "Avg_FreeFlow_Travel_Time",
        "Avg_Congestion",
        "Road_Length_km",
        "Road_Segments",
        "Road_Density",
        "Transport_Count"
    ],

    "Weather": [
        "2m_Temperature",
        "2m_Dewpoint_Temperature",
        "Surface_Pressure",
        "Total_Precipitation",
        "10m_U_Wind",
        "10m_V_Wind",
        "AT_C",
        "RH_Percent",
        "WS_m_s",
        "WD_deg",
        "RF_mm",
        "TOT-RF_mm",
        "SR_W_mt2",
        "BP_mmHg",
        "VWS_m_s"
    ],

    "Green Cover": [
        "NDVI",
        "TreeCoverPercent",
        "forest",
        "garden",
        "grass",
        "park",
        "wood"
    ],

    "Urban Infrastructure": [
        "BuiltUpPercent",
        "commercial",
        "construction",
        "industrial",
        "residential",
        "retail",
        "Hospital_Count",
        "School_Count"
    ],

    "Satellite": [
        "NDWI",
        "AOD",
        "FireHotspots",
        "Elevation",
        "LandCoverCode"
    ],

    "Location & Time": [
        "Latitude",
        "Longitude",
        "Hour",
        "Day",
        "Month",
        "DayOfWeek",
        "Weekend",
        "City_Chennai",
        "Station_BTM Layout",
        "Station_Bapuji Nagar",
        "Station_Hebbal",
        "Station_Kodungaiyur",
        "Station_Mailasandra (RVCE)",
        "Station_Manali",
        "Station_Peenya",
        "Station_Perungudi",
        "Station_Velachery Residential Area"
    ]
}

# ============================================================
# Calculate Source Attribution
# ============================================================

def calculate_source_attribution(
    shap_values: np.ndarray,
    feature_names: list,
    feature_groups: dict
) -> dict:
    """
    Aggregate SHAP values into predefined feature groups.

    Returns:
        Dictionary containing total SHAP contribution
        for each feature group.
    """

    attribution = {}

    for group, features in feature_groups.items():

        total = 0.0

        for feature in features:

            if feature in feature_names:

                idx = feature_names.index(feature)
                total += shap_values[idx]

        attribution[group] = total

    return attribution


# ============================================================
# Analyse Prediction
# ============================================================

def analyse_prediction(features: np.ndarray) -> pd.DataFrame:
    """
    Generate grouped SHAP-based source attribution.

    Args:
        features : numpy array of shape (1, n_features)

    Returns:
        DataFrame with:
        - Source
        - Contribution
        - Percentage
    """

    # Generate SHAP explanation
    explanation = explainer(features)

    shap_values = explanation.values[0]

    # Aggregate contributions
    attribution = calculate_source_attribution(
        shap_values,
        FEATURE_NAMES,
        FEATURE_GROUPS
    )

    # Convert to DataFrame
    df = pd.DataFrame(
        attribution.items(),
        columns=[
            "Source",
            "Contribution"
        ]
    )

    # Calculate percentage contribution
    total = df["Contribution"].abs().sum()

    if total == 0:
        df["Percentage"] = 0.0
    else:
        df["Percentage"] = (
            df["Contribution"].abs() / total
        ) * 100

    # Sort by highest contribution
    df = df.sort_values(
        by="Percentage",
        ascending=False
    ).reset_index(drop=True)

    return df