"""
AQI Utility Functions
"""


def get_aqi_category(aqi: float) -> str:
    """
    Convert AQI value to CPCB category.
    """

    if aqi <= 50:
        return "Good"

    elif aqi <= 100:
        return "Satisfactory"

    elif aqi <= 200:
        return "Moderate"

    elif aqi <= 300:
        return "Poor"

    elif aqi <= 400:
        return "Very Poor"

    return "Severe"


# CPCB-style AQI color scale, shared by every part of the app that
# needs to color-code an AQI value (map markers, dashboard badges,
# admin cards) so the palette is consistent everywhere.
AQI_COLOR_SCALE = {
    "Good": "#4CAF50",
    "Satisfactory": "#A3D977",
    "Moderate": "#FDD835",
    "Poor": "#FB8C00",
    "Very Poor": "#E53935",
    "Severe": "#6A1B1A",
}


def get_aqi_color(aqi: float) -> str:
    """
    Return the hex color associated with an AQI value's category.
    """
    return AQI_COLOR_SCALE[get_aqi_category(aqi)]
