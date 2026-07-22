import { useEffect, useState } from "react";
import {
    MapContainer,
    TileLayer,
    CircleMarker,
    Popup
} from "react-leaflet";

import "leaflet/dist/leaflet.css";
import "./PollutionHeatMap.css";

import { getMapStations } from "../../services/api";

function getRadius(aqi) {
    if (aqi <= 50) return 12;
    if (aqi <= 100) return 18;
    if (aqi <= 200) return 26;
    if (aqi <= 300) return 32;
    return 38;
}

function PollutionHeatMap() {

    const [stations, setStations] = useState([]);
    const [error, setError] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {

        getMapStations()
            .then((data) => setStations(data.stations))
            .catch((err) => setError(err.message))
            .finally(() => setLoading(false));

    }, []);

    // Center the map on the average position of all stations we have,
    // rather than a hardcoded city, so this works for any dataset.
    const center = stations.length
        ? [
            stations.reduce((sum, s) => sum + s.latitude, 0) / stations.length,
            stations.reduce((sum, s) => sum + s.longitude, 0) / stations.length
        ]
        : [20.5937, 78.9629]; // fallback: center of India

    return (

        <div className="heatmap-container">

            <h2>🌍 Live Pollution Monitoring Map</h2>

            <p>
                Real-time AQI across all monitored stations
            </p>

            {loading && <p>Loading station data...</p>}

            {error && (
                <p style={{ color: "#c62828" }}>
                    Unable to load map data: {error}
                </p>
            )}

            {!loading && !error && (

                <MapContainer
                    center={center}
                    zoom={stations.length ? 6 : 4}
                    className="heatmap"
                >

                    <TileLayer
                        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                    />

                    {

                        stations.map((zone, index) => (

                            <CircleMarker

                                key={index}

                                center={[zone.latitude, zone.longitude]}

                                radius={getRadius(zone.aqi)}

                                pathOptions={{

                                    color: zone.color,

                                    fillColor: zone.color,

                                    fillOpacity: 0.6

                                }}

                            >

                                <Popup>

                                    <h3>{zone.station}</h3>

                                    <p style={{ margin: 0, color: "#666" }}>{zone.city}</p>

                                    <hr />

                                    <p>
                                        <strong>AQI :</strong> {zone.aqi}
                                    </p>

                                    <p>
                                        <strong>Category :</strong> {zone.category}
                                    </p>

                                </Popup>

                            </CircleMarker>

                        ))

                    }

                </MapContainer>

            )}

            <div className="legend">

                <div>
                    <span style={{ background: "#4CAF50" }} className="legend-dot"></span>
                    Good (0–50)
                </div>

                <div>
                    <span style={{ background: "#A3D977" }} className="legend-dot"></span>
                    Satisfactory (51–100)
                </div>

                <div>
                    <span style={{ background: "#FDD835" }} className="legend-dot"></span>
                    Moderate (101–200)
                </div>

                <div>
                    <span style={{ background: "#FB8C00" }} className="legend-dot"></span>
                    Poor (201–300)
                </div>

                <div>
                    <span style={{ background: "#E53935" }} className="legend-dot"></span>
                    Very Poor (301–400)
                </div>

                <div>
                    <span style={{ background: "#6A1B1A" }} className="legend-dot"></span>
                    Severe (400+)
                </div>

            </div>

        </div>

    );

}

export default PollutionHeatMap;
