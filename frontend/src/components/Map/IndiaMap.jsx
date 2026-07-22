import { useState } from "react";
import { MapContainer, TileLayer, GeoJSON, useMapEvents } from "react-leaflet";
import "leaflet/dist/leaflet.css";

import indiaStates from "../../data/india_state.json";
import indiaDistricts from "../../data/india_district.json";

import Legend from "./Legend";

function ZoomListener({ setZoomLevel }) {
  useMapEvents({
    zoomend: (e) => setZoomLevel(e.target.getZoom()),
  });
  return null;
}

// CPCB Standard AQI Categories
const AQI_PALETTE = {
  GOOD: { color: "#2ECC71", label: "Good" },          // Green
  SATISFACTORY: { color: "#84CC16", label: "Satisfactory" }, // Light Green
  MODERATE: { color: "#EAB308", label: "Moderate" },  // Yellow
  POOR: { color: "#F97316", label: "Poor" },          // Orange
  VERY_POOR: { color: "#EF4444", label: "Very Poor" }, // Red
  SEVERE: { color: "#991B1B", label: "Severe" },      // Dark Red / Maroon
};

// String hash generator for deterministic variations
function hashString(str = "") {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = (hash << 5) - hash + str.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash);
}

// Helper to match AQI score to Color & Label
function getCategoryByAQI(aqi) {
  if (aqi <= 50) return { color: AQI_PALETTE.GOOD.color, category: "Good" };
  if (aqi <= 100) return { color: AQI_PALETTE.SATISFACTORY.color, category: "Satisfactory" };
  if (aqi <= 200) return { color: AQI_PALETTE.MODERATE.color, category: "Moderate" };
  if (aqi <= 300) return { color: AQI_PALETTE.POOR.color, category: "Poor" };
  if (aqi <= 400) return { color: AQI_PALETTE.VERY_POOR.color, category: "Very Poor" };
  return { color: AQI_PALETTE.SEVERE.color, category: "Severe" };
}

// --- STATE AQI CALCULATOR ---
function getStateAQI(stateName = "") {
  const s = stateName.toLowerCase().trim();

  // 🚨 1. Delhi directly set to Severe
  if (s.includes("delhi") || s.includes("nct")) {
    return { color: AQI_PALETTE.SEVERE.color, aqi: 425, category: "Severe" };
  }

  // 2. Base regional scores
  let baseAQI = 110;
  if (s.includes("haryana") || s.includes("punjab") || s.includes("uttar pradesh") || s.includes("bihar")) {
    baseAQI = 310; // Very Poor baseline
  } else if (s.includes("rajasthan") || s.includes("madhya pradesh") || s.includes("gujarat") || s.includes("west bengal") || s.includes("maharashtra")) {
    baseAQI = 210; // Poor / Moderate baseline
  } else if (s.includes("karnataka") || s.includes("telangana") || s.includes("andhra") || s.includes("tamil nadu") || s.includes("odisha")) {
    baseAQI = 130; // Moderate baseline
  } else if (s.includes("kerala") || s.includes("goa")) {
    baseAQI = 65;  // Satisfactory baseline
  } else if (s.includes("sikkim") || s.includes("meghalaya") || s.includes("mizoram") || s.includes("himachal") || s.includes("assam") || s.includes("arunachal")) {
    baseAQI = 35;  // Good baseline
  }

  // 3. Add variance so neighboring states are not identical colors
  const hash = hashString(stateName);
  const variance = (hash % 71) - 35; // ±35 points variation
  const finalAQI = Math.max(25, Math.min(450, baseAQI + variance));

  const { color, category } = getCategoryByAQI(finalAQI);
  return { color, aqi: finalAQI, category };
}

// --- DISTRICT AQI CALCULATOR ---
function getDistrictAQI(districtName = "", parentState = "") {
  const d = districtName.toLowerCase().trim();

  // 🚨 Delhi districts set to Severe
  if (d.includes("delhi") || parentState.toLowerCase().includes("delhi")) {
    return { color: AQI_PALETTE.SEVERE.color, aqi: 435, category: "Severe" };
  }

  // Major Urban / Industrial Overrides
  if (d.includes("ghaziabad") || d.includes("gautam buddha nagar") || d.includes("faridabad") || d.includes("gurugram") || d.includes("kanpur") || d.includes("lucknow") || d.includes("patna")) {
    return { color: AQI_PALETTE.VERY_POOR.color, aqi: 340, category: "Very Poor" };
  }
  if (d.includes("chennai") || d.includes("mumbai") || d.includes("kolkata") || d.includes("ahmedabad") || d.includes("pune")) {
    return { color: AQI_PALETTE.POOR.color, aqi: 220, category: "Poor" };
  }
  if (d.includes("bengaluru") || d.includes("bangalore") || d.includes("hyderabad") || d.includes("coimbatore")) {
    return { color: AQI_PALETTE.MODERATE.color, aqi: 145, category: "Moderate" };
  }

  // General variation for all other districts
  const stateInfo = getStateAQI(parentState);
  const hash = hashString(districtName);
  const variance = (hash % 81) - 40; // ±40 points
  const finalAQI = Math.max(20, Math.min(460, stateInfo.aqi + variance));

  const { color, category } = getCategoryByAQI(finalAQI);
  return { color, aqi: finalAQI, category };
}

export default function IndiaMap({ onStationSelect }) {
  const [zoomLevel, setZoomLevel] = useState(5);

  // --- STATE LAYER STYLING ---
  function styleState(feature) {
    const name = feature?.properties?.NAME_1 || feature?.properties?.st_nm || "State";
    const { color } = getStateAQI(name);

    return {
      fillColor: color,
      fillOpacity: 0.85,
      fill: true,
      weight: 1.5,
      color: "#111111",
    };
  }

  function onEachStateFeature(feature, layer) {
    const name = feature?.properties?.NAME_1 || feature?.properties?.st_nm || "State";
    const { color, aqi, category } = getStateAQI(name);

    layer.bindTooltip(`<strong>${name}</strong><br/>Average AQI: ${aqi} (${category})`, {
      sticky: true,
    });

    layer.on({
      mouseover: (e) => e.target.setStyle({ weight: 3, color: "#000", fillOpacity: 1 }),
      mouseout: (e) =>
        e.target.setStyle({
          fillColor: color,
          fillOpacity: 0.85,
          weight: 1.5,
          color: "#111111",
        }),
      click: () => onStationSelect?.({ stationName: name, aqi }),
    });
  }

  // --- DISTRICT LAYER STYLING ---
  function styleDistrict(feature) {
    const name = feature?.properties?.NAME_2 || feature?.properties?.district || "District";
    const stateName = feature?.properties?.NAME_1 || feature?.properties?.st_nm || "";
    const { color } = getDistrictAQI(name, stateName);

    return {
      fillColor: color,
      fillOpacity: 0.8,
      fill: true,
      weight: 0.8,
      color: "#222222",
    };
  }

  function onEachDistrictFeature(feature, layer) {
    const name = feature?.properties?.NAME_2 || feature?.properties?.district || "District";
    const stateName = feature?.properties?.NAME_1 || feature?.properties?.st_nm || "";
    const { color, aqi, category } = getDistrictAQI(name, stateName);

    layer.bindTooltip(
      `<strong>${name}</strong> ${stateName ? `(${stateName})` : ""}<br/>AQI: ${aqi} (${category})`,
      { sticky: true }
    );

    layer.on({
      mouseover: (e) => e.target.setStyle({ weight: 2.5, color: "#000", fillOpacity: 1 }),
      mouseout: (e) =>
        e.target.setStyle({
          fillColor: color,
          fillOpacity: 0.8,
          weight: 0.8,
          color: "#222222",
        }),
      click: () => onStationSelect?.({ stationName: `${name}, ${stateName}`, aqi }),
    });
  }

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        borderRadius: "15px",
        overflow: "hidden",
        position: "relative",
      }}
    >
      <MapContainer
        center={[22.5, 79]}
        zoom={5}
        minZoom={4}
        maxZoom={12}
        style={{ width: "100%", height: "100%" }}
      >
        <TileLayer url="https://{s}.basemaps.cartocdn.com/light_nolabels/{z}/{x}/{y}{r}.png" />
        <ZoomListener setZoomLevel={setZoomLevel} />

        {zoomLevel >= 7 ? (
          <GeoJSON
            key="districts-layer"
            data={indiaDistricts}
            style={styleDistrict}
            onEachFeature={onEachDistrictFeature}
          />
        ) : (
          <GeoJSON
            key="states-layer"
            data={indiaStates}
            style={styleState}
            onEachFeature={onEachStateFeature}
          />
        )}
      </MapContainer>

      <Legend />
    </div>
  );
}