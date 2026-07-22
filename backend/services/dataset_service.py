from pathlib import Path
import pandas as pd
import json


# --------------------------------------------------
# Paths
# --------------------------------------------------

BASE_DIR = Path(__file__).resolve().parent.parent.parent

DATASET_PATH = (
    BASE_DIR
    / "datasets"
    / "processed"
    / "data_set.csv"
)

FEATURE_PATH = (
    BASE_DIR
    / "backend"
    / "models"
    / "feature_names.json"
)



# --------------------------------------------------
# Peak Pollution Time
# --------------------------------------------------

def get_peak_pollution_time(city: str, station: str):

    station_df = df[
        (df["City"] == city) &
        (df["Station"] == station)
    ]

    if station_df.empty:
        return "Unavailable"

    hourly_avg = station_df.groupby("Hour")["AQI"].mean()

    peak_hour = int(hourly_avg.idxmax())

    next_hour = (peak_hour + 1) % 24

    return f"{peak_hour}:00 - {next_hour}:00"


# --------------------------------------------------
# Load Dataset
# --------------------------------------------------

if not DATASET_PATH.exists():
    raise FileNotFoundError(
        f"Dataset not found at: {DATASET_PATH}"
    )

df = pd.read_csv(DATASET_PATH)
print(df.columns.tolist())

print(
    f"Dataset loaded successfully: "
    f"{df.shape[0]} rows, {df.shape[1]} columns"
)


# --------------------------------------------------
# Load Model Feature Names
# --------------------------------------------------

with open(FEATURE_PATH, "r") as f:
    FEATURE_NAMES = json.load(f)

print(
    f"Loaded {len(FEATURE_NAMES)} model features"
)


# --------------------------------------------------
# Validate Feature Compatibility
# --------------------------------------------------

MISSING_FEATURES = [
    feature
    for feature in FEATURE_NAMES
    if feature not in df.columns
]

if MISSING_FEATURES:

    print(
        "WARNING: Model features missing "
        "from dataset:"
    )

    print(MISSING_FEATURES)

else:

    print(
        "Dataset contains all model features"
    )
