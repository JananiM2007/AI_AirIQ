"""
Prediction Service

Loads the trained AQI model and performs predictions.
"""

import joblib
import numpy as np

from backend.config import MODEL_PATH
from backend.logger import logger

# Load model ONCE
model = joblib.load(MODEL_PATH)

logger.info("AQI Model Loaded Successfully")


def predict_aqi(features: np.ndarray) -> float:
    """
    Predict AQI from processed feature vector.

    Parameters
    ----------
    features : np.ndarray
        Shape (1, n_features)

    Returns
    -------
    float
        Predicted AQI
    """

    prediction = model.predict(features)

    return float(prediction[0])