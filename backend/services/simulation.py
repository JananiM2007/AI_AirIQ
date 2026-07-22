"""
Simulation Service
"""

import json
from pathlib import Path

import numpy as np

from backend.services.prediction import predict_aqi

BASE_DIR = Path(__file__).resolve().parent.parent

FEATURE_PATH = BASE_DIR / "models" / "feature_names.json"

with open(FEATURE_PATH) as f:
    FEATURE_NAMES = json.load(f)


def simulate(features: np.ndarray, modifications: dict):
    """
    Apply modifications to selected features
    and predict new AQI.
    """

    simulated = features.copy()

    invalid_features = []

    for feature, value in modifications.items():

        if feature not in FEATURE_NAMES:
            invalid_features.append(feature)
            continue

        idx = FEATURE_NAMES.index(feature)

        current = simulated[0][idx]

        # Percentage reduction
        if value < 0:
            simulated[0][idx] = current * (1 + value)

        # Percentage increase
        elif value <= 1:
            simulated[0][idx] = current * (1 + value)

        # Absolute value
        else:
            simulated[0][idx] = value

            if invalid_features:
                raise ValueError(
                    f"Unknown feature(s): {', '.join(invalid_features)}"
                )

            original = predict_aqi(features)

            new = predict_aqi(simulated)

    return original, new