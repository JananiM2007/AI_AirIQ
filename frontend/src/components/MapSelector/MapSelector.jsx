import { useState, useEffect, useMemo } from "react";

import {
    MapContainer,
    TileLayer,
    Marker,
    CircleMarker,
    Popup,
    useMapEvents
} from "react-leaflet";

import "leaflet/dist/leaflet.css";

import "./MapSelector.css";

import { getMapStations } from "../../services/api";

function haversineKm(lat1, lon1, lat2, lon2) {
    const R = 6371;
    const dLat = ((lat2 - lat1) * Math.PI) / 180;
    const dLon = ((lon2 - lon1) * Math.PI) / 180;
    const a =
        Math.sin(dLat / 2) ** 2 +
        Math.cos((lat1 * Math.PI) / 180) *
        Math.cos((lat2 * Math.PI) / 180) *
        Math.sin(dLon / 2) ** 2;
    return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function LocationMarker({ setPosition }) {

    useMapEvents({
        click(e) {
            setPosition({
                lat: e.latlng.lat,
                lng: e.latlng.lng
            });
        }
    });

    return null;
}

function MapSelector({ onStationFound }) {

    const [position, setPosition] = useState(null);
    const [stations, setStations] = useState([]);
    const [loadingStations, setLoadingStations] = useState(true);
    const [resolving, setResolving] = useState(false);

    useEffect(() => {

        getMapStations()
            .then((data) => setStations(data.stations))
            .catch(() => setStations([]))
            .finally(() => setLoadingStations(false));

    }, []);

    // Whenever the user picks a point, find the closest real
    // monitoring station to it (no fake AQI value — this is the
    // actual nearest station's real, current data). Derived
    // directly from state rather than stored separately.
    const nearest = useMemo(() => {

        if (!position || stations.length === 0) {
            return null;
        }

        let closest = null;
        let closestDistance = Infinity;

        for (const station of stations) {
            const distance = haversineKm(
                position.lat, position.lng,
                station.latitude, station.longitude
            );

            if (distance < closestDistance) {
                closestDistance = distance;
                closest = station;
            }
        }

        return closest ? { ...closest, distanceKm: closestDistance } : null;

    }, [position, stations]);

    const center = stations.length
        ? [stations[0].latitude, stations[0].longitude]
        : [20.5937, 78.9629];

    const useThisStation = async () => {

        if (!nearest) {
            alert("Please select a point on the map near a monitoring station.");
            return;
        }

        setResolving(true);

        try {
            await onStationFound(nearest.city, nearest.station);
        } finally {
            setResolving(false);
        }

    };

    return (

        <div className="map-container">

            <h2>🗺 Select Location</h2>

            <p style={{ fontSize: "14px", color: "#666" }}>
                Click anywhere on the map — we'll use data from the closest
                real monitoring station.
            </p>

            {loadingStations && <p>Loading monitoring stations...</p>}

            <MapContainer
                center={center}
                zoom={stations.length ? 6 : 4}
                className="map"
            >

                <TileLayer
                    url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
                />

                <LocationMarker setPosition={setPosition} />

                {stations.map((station, index) => (
                    <CircleMarker
                        key={index}
                        center={[station.latitude, station.longitude]}
                        radius={8}
                        pathOptions={{
                            color: station.color,
                            fillColor: station.color,
                            fillOpacity: 0.7
                        }}
                    >
                        <Popup>
                            <strong>{station.station}</strong>, {station.city}
                            <br />
                            AQI: {station.aqi} ({station.category})
                        </Popup>
                    </CircleMarker>
                ))}

                {position && (
                    <Marker position={[position.lat, position.lng]} />
                )}

            </MapContainer>

            {position && (

                <div className="coordinates">

                    <p>Latitude : {position.lat.toFixed(4)}</p>
                    <p>Longitude : {position.lng.toFixed(4)}</p>

                    {nearest && (
                        <p>
                            Nearest station: <strong>{nearest.station}, {nearest.city}</strong>
                            {" "}(~{nearest.distanceKm.toFixed(1)} km away) —
                            current AQI <strong>{nearest.aqi}</strong> ({nearest.category})
                        </p>
                    )}

                    <button onClick={useThisStation} disabled={!nearest || resolving}>
                        {resolving ? "Loading..." : "Use This Location"}
                    </button>

                </div>

            )}

        </div>

    );

}

export default MapSelector;
