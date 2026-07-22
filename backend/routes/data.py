import numpy as np
import pandas as pd

from fastapi import APIRouter, HTTPException

from backend.services.dataset_service import (
    df,
    FEATURE_NAMES
)

from backend.services.prediction import predict_aqi
from backend.utils.aqi_utils import get_aqi_category, get_aqi_color

router = APIRouter(
    prefix="/data",
    tags=["Dataset"]
)


def _latest_snapshot_per_station() -> pd.DataFrame:
    """
    Collapse the dataset to one (most recent, by Month/Day/Hour) row
    per City+Station. Used by every aggregate/map endpoint below so
    the admin dashboard and map always reflect real measured data
    instead of hardcoded numbers.
    """

    sorted_df = df.sort_values(by=["Month", "Day", "Hour"])
    return sorted_df.groupby(["City", "Station"], as_index=False).last()


@router.get("/map-stations")
def get_map_stations():
    """
    One representative (most recent) record per monitoring station,
    including coordinates, actual AQI and its CPCB color, for map
    visualization.
    """

    latest = _latest_snapshot_per_station()

    stations = []

    for _, row in latest.iterrows():

        if pd.isna(row.get("Latitude")) or pd.isna(row.get("Longitude")):
            continue

        if pd.isna(row.get("AQI")):
            continue

        aqi_value = round(float(row["AQI"]), 2)

        stations.append({
            "city": str(row["City"]),
            "station": str(row["Station"]),
            "latitude": float(row["Latitude"]),
            "longitude": float(row["Longitude"]),
            "aqi": aqi_value,
            "category": str(row["AQI_Category"]) if pd.notna(row["AQI_Category"]) else get_aqi_category(aqi_value),
            "color": get_aqi_color(aqi_value),
        })

    return {
        "station_count": len(stations),
        "stations": stations
    }


@router.get("/summary")
def get_summary():
    """
    City-wide aggregate stats for the admin dashboard overview cards.
    """

    latest = _latest_snapshot_per_station()
    valid_aqi = latest["AQI"].dropna()

    if valid_aqi.empty:
        raise HTTPException(status_code=404, detail="No AQI data available.")

    average_aqi = float(valid_aqi.mean())

    # "Active alerts" = stations currently at Poor or worse.
    active_alerts = int((valid_aqi > 200).sum())

    if average_aqi <= 100:
        risk_level = "Low"
    elif average_aqi <= 200:
        risk_level = "Medium"
    elif average_aqi <= 300:
        risk_level = "High"
    else:
        risk_level = "Severe"

    return {
        "average_aqi": round(average_aqi, 2),
        "average_category": get_aqi_category(average_aqi),
        "active_alerts": active_alerts,
        "station_count": int(len(latest)),
        "city_count": int(latest["City"].nunique()),
        "risk_level": risk_level,
    }


@router.get("/high-risk")
def get_high_risk_zones(limit: int = 5):
    """
    Top-N stations by current AQI, worst first — for the admin
    dashboard's "High Risk Zones" panel.
    """

    latest = _latest_snapshot_per_station()
    latest = latest.dropna(subset=["AQI"]).sort_values(by="AQI", ascending=False).head(limit)

    zones = []

    for _, row in latest.iterrows():
        aqi_value = round(float(row["AQI"]), 2)
        zones.append({
            "city": str(row["City"]),
            "station": str(row["Station"]),
            "aqi": aqi_value,
            "category": str(row["AQI_Category"]) if pd.notna(row["AQI_Category"]) else get_aqi_category(aqi_value),
            "color": get_aqi_color(aqi_value),
            "month": int(row["Month"]),
            "day": int(row["Day"]),
            "hour": int(row["Hour"]),
        })

    return {"zones": zones}


@router.get("/live-alerts")
def get_live_alerts(limit: int = 6, threshold: float = 150.0):
    """
    Stations currently above `threshold` AQI, with the dominant
    pollutant named from that station's own sub-index columns —
    used for the admin dashboard's "Live Alerts" feed.
    """

    latest = _latest_snapshot_per_station()
    latest = latest.dropna(subset=["AQI"])
    latest = latest[latest["AQI"] > threshold].sort_values(by="AQI", ascending=False).head(limit)

    pollutant_columns = {
        "PM2.5": "PM2.5_AQI",
        "PM10": "PM10_AQI",
        "NO2": "NO2_AQI",
        "SO2": "SO2_AQI",
        "CO": "CO_AQI",
        "Ozone": "Ozone_AQI",
        "NH3": "NH3_AQI",
    }
    
    alerts = []

    for _, row in latest.iterrows():

        # Identify the pollutant with the highest sub-index for this row.
        sub_scores = {
            name: row[col]
            for name, col in pollutant_columns.items()
            if col in row.index and pd.notna(row[col])
        }

        dominant = max(sub_scores, key=sub_scores.get) if sub_scores else None
        aqi_value = round(float(row["AQI"]), 2)
        category = str(row["AQI_Category"]) if pd.notna(row["AQI_Category"]) else get_aqi_category(aqi_value)

        if aqi_value > 300:
            level = "critical"
        elif aqi_value > 200:
            level = "warning"
        else:
            level = "info"

        message = (
            f"{dominant} levels driving AQI to {category}"
            if dominant else
            f"AQI at {category} level"
        )

        alerts.append({
            "level": level,
            "city": str(row["City"]),
            "area": str(row["Station"]),
            "aqi": aqi_value,
            "message": message,
        })

    return {"alerts": alerts}

@router.get("/stations")
def get_stations(city: str):
    """
    Return all unique stations for the selected city.
    """

    filtered_df = df[
        df["City"].astype(str).str.lower()
        == city.strip().lower()
    ]

    stations = (
        filtered_df["Station"]
        .dropna()
        .astype(str)
        .unique()
        .tolist()
    )

    stations.sort()

    return {
        "city": city,
        "stations": stations
    }

@router.get("/records")
def get_records(
    city: str,
    station: str,
    month: int = None,
    day: int = None
):
    """
    Return available date/time records
    for a selected city and station.

    Optional month and day filters can
    narrow down the available records.
    """

    filtered_df = df[
        (
            df["City"]
            .astype(str)
            .str.lower()
            == city.strip().lower()
        )
        &
        (
            df["Station"]
            .astype(str)
            .str.lower()
            == station.strip().lower()
        )
    ]

    if month is not None:
        filtered_df = filtered_df[
            filtered_df["Month"] == month
        ]

    if day is not None:
        filtered_df = filtered_df[
            filtered_df["Day"] == day
        ]

    records = (
        filtered_df[
            [
                "Month",
                "Day",
                "Hour"
            ]
        ]
        .drop_duplicates()
        .sort_values(
            by=[
                "Month",
                "Day",
                "Hour"
            ]
        )
        .to_dict(
            orient="records"
        )
    )

    return {
        "city": city,
        "station": station,
        "record_count": len(records),
        "records": records
    }

@router.get("/cities")
def get_cities():
    """
    Return all unique cities available in the dataset.
    """

    cities = (
        df["City"]
        .dropna()
        .astype(str)
        .unique()
        .tolist()
    )

    cities.sort()

    return {
        "cities": cities
    }


@router.get("/predict")
def predict_from_dataset(
    city: str,
    station: str,
    month: int,
    day: int,
    hour: int
):
    """
    Select one dataset record and predict AQI
    using the exact model feature order.

    Returns:
    - Predicted AQI
    - Actual AQI
    - Pollutant concentrations
    - Exact 76-feature model input vector
    """

    try:

        # --------------------------------------------------
        # Find matching dataset row
        # --------------------------------------------------

        filtered_df = df[
            (
                df["City"]
                .astype(str)
                .str.lower()
                == city.strip().lower()
            )
            &
            (
                df["Station"]
                .astype(str)
                .str.lower()
                == station.strip().lower()
            )
            &
            (df["Month"] == month)
            &
            (df["Day"] == day)
            &
            (df["Hour"] == hour)
        ]


        # --------------------------------------------------
        # Validate record
        # --------------------------------------------------

        if filtered_df.empty:

            raise HTTPException(
                status_code=404,
                detail=(
                    "No dataset record found for "
                    "the selected location and time."
                )
            )


        # Use first matching row
        row = filtered_df.iloc[0]


        # --------------------------------------------------
        # Prepare model input
        # --------------------------------------------------

        # Create dictionary containing all model features
        # initialized to zero
        model_input = {
            feature: 0.0
            for feature in FEATURE_NAMES
        }


        # --------------------------------------------------
        # Copy numerical features from dataset
        # --------------------------------------------------

        for feature in FEATURE_NAMES:

            if feature in row.index:

                value = row[feature]

                # Protect against missing / NaN values
                if pd.notna(value):

                    model_input[feature] = float(value)


        # --------------------------------------------------
        # One-hot encode City
        # --------------------------------------------------

        city_feature = f"City_{row['City']}"

        if city_feature in model_input:

            model_input[city_feature] = 1.0


        # --------------------------------------------------
        # One-hot encode Station
        # --------------------------------------------------

        station_feature = f"Station_{row['Station']}"

        if station_feature in model_input:

            model_input[station_feature] = 1.0


        # --------------------------------------------------
        # Convert to NumPy array in EXACT model feature order
        # --------------------------------------------------

        feature_values = np.array(
            [
                model_input[feature]
                for feature in FEATURE_NAMES
            ],
            dtype=float
        )


        features = feature_values.reshape(
            1,
            -1
        )


        # --------------------------------------------------
        # Predict AQI
        # --------------------------------------------------

        predicted_aqi = predict_aqi(
            features
        )

        category = get_aqi_category(
            predicted_aqi
        )

        # --------------------------------------------------
        # Weather
        # --------------------------------------------------

        weather = {
            "temperature": round(float(row["AT_C"]), 2),
            "humidity": round(float(row["RH_Percent"]), 2),
            "wind_speed": round(float(row["WS_m_s"]), 2),
            "rainfall": round(float(row["RF_mm"]), 2),
        }

        # --------------------------------------------------
        # AQI History
        # --------------------------------------------------

        aqi_history = (
            df[
                (df["City"] == row["City"]) &
                (df["Station"] == row["Station"])
            ]
            .sort_values(["Month", "Day", "Hour"])
            ["AQI"]
            .tail(7)
            .round(2)
            .tolist()
        )

        # --------------------------------------------------
        # AQI Forecast
        # --------------------------------------------------

        # --------------------------------------------------
# AQI Forecast
# Uses the selected station's recent AQI values
# --------------------------------------------------

        station_history = (
            df[
                (df["City"] == row["City"]) &
                (df["Station"] == row["Station"])
            ]
            .sort_values(["Month", "Day", "Hour"])
        )

        last_three = (
            station_history["AQI"]
            .dropna()
            .tail(3)
            .tolist()
        )

        if len(last_three) == 3:

            today = round(float(last_three[2]), 2)

            tomorrow = round(
                (last_three[1] + last_three[2]) / 2,
                2
            )

            day_after = round(
                sum(last_three) / 3,
                2
            )

            aqi_forecast = [
                today,
                tomorrow,
                day_after
            ]

        else:

            aqi_forecast = [
                round(predicted_aqi, 2),
                round(predicted_aqi, 2),
                round(predicted_aqi, 2),
            ]
        # --------------------------------------------------
        # Helper function for safely reading pollutants
        # --------------------------------------------------

        def get_pollutant(*possible_names):

            for column in possible_names:

                if column in row.index:

                    value = row[column]

                    if pd.notna(value):

                        return round(
                            float(value),
                            2
                        )

            return None


        # --------------------------------------------------
        # Pollutant concentrations
        #
        # Multiple possible column names are checked
        # because dataset naming may differ.
        # --------------------------------------------------

        pollutants = {

            "pm25": get_pollutant(
                "PM2.5_µg_m³"
            ),

            "pm10": get_pollutant(
                "PM10_µg_m³"
            ),

            "co": get_pollutant(
                "CO_mg_m³"
            ),

            "no2": get_pollutant(
                "NO2_µg_m³"
            ),

            "so2": get_pollutant(
                "SO2_µg_m³"
            ),

            "o3": get_pollutant(
                "Ozone_µg_m³"
            )
        }
        weather = {
            "temperature": round(float(row["AT_C"]), 2),
            "humidity": round(float(row["RH_Percent"]), 2),
            "wind_speed": round(float(row["WS_m_s"]), 2),
            "rainfall": round(float(row["RF_mm"]), 2),
        }
        # --------------------------------------------------
        # Response
        # --------------------------------------------------

        return {

            "city": str(row["City"]),

            "station": str(row["Station"]),

            "month": month,

            "day": day,

            "hour": hour,


            # ML Prediction

            "predicted_aqi": round(
                float(predicted_aqi),
                2
            ),

            "category": category,

            "color": get_aqi_color(
                float(predicted_aqi)
            ),


            # Actual AQI from dataset

            "actual_aqi": round(
                float(row["AQI"]),
                2
            ),

            "actual_category": str(
                row["AQI_Category"]
            ),


            # Pollutant concentrations

            "pollutants": pollutants,
            
            "weather": weather,
            "aqi_history": aqi_history,
            "aqi_forecast": aqi_forecast,

            # Exact model input vector
            # IMPORTANT:
            # This follows FEATURE_NAMES order.

            "features": feature_values.tolist(),

            # The same values, but keyed by feature name — lets the
            # frontend look up a specific feature's current value
            # (e.g. to build a /simulate request) without needing to
            # know FEATURE_NAMES' order itself.
            "raw_features": model_input,
        }


    except HTTPException:

        raise


    except Exception as e:

        raise HTTPException(
            status_code=500,
            detail=(
                f"Dataset prediction failed: "
                f"{str(e)}"
            )
        )