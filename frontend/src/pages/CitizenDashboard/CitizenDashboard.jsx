import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import "./CitizenDashboard.css";

import MapSelector from "../../components/MapSelector/MapSelector";
import AQITrend from "../../components/AQITrend/AQITrend";
import WeatherCard from "../../components/WeatherCard/WeatherCard";
import EnvironmentalInsights from "../../components/EnvironmentalInsights/EnvironmentalInsights";

import AQIForecast from "../../components/AQIForecast/AQIForecast";

import { useAuth } from "../../context/useAuth";

import {
  getStations,
  getRecords,
  predictFromDataset,
  analyseAQI,
  getRecommendations
} from "../../services/api";
const CITY_STATIONS = {
  Chennai: [
    "Alandur",
    "Kodungaiyur",
    "Manali",
    "Perungudi",
    "Velachery Residential Area",
  ],
  Bengaluru: [
    "BTM Layout",
    "Bapuji Nagar",
    "Hebbal",
    "Mailasandra (RVCE)",
    "Peenya",
  ],
};
function CitizenDashboard() {

  const navigate = useNavigate();
  const { user, logout: authLogout } = useAuth();

  // -------------------------------------------------------
  // Dashboard State
  // -------------------------------------------------------

  const [showMap, setShowMap] = useState(false);

  const [city, setCity] = useState("Chennai");
  const [station, setStation] = useState("Alandur");

  const [location, setLocation] = useState("");
  const [aqi, setAqi] = useState(null);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);


  // -------------------------------------------------------
  // Pollutant State
  // Populated from the backend's /data/predict endpoint
  // -------------------------------------------------------

  const [pollutants, setPollutants] = useState({
    pm25: null,
    pm10: null,
    co: null,
    no2: null,
    so2: null,
    o3: null,
    
  });

  const [weather, setWeather] = useState({
    temperature: 0,
    humidity: 0,
    wind_speed: 0,
    rainfall: 0,
  });

  const [aqiHistory, setAqiHistory] = useState([]);

  const [forecast, setForecast] = useState([]);
  // -------------------------------------------------------
  // Dynamic Causes
  // Populated using /analyse
  // -------------------------------------------------------

  const [causes, setCauses] = useState([]);


  // -------------------------------------------------------
  // Dynamic Recommendations
  // Populated using /recommend
  // -------------------------------------------------------

  const [suggestions, setSuggestions] = useState([]);
  const [insights, setInsights] = useState(null);

  // -------------------------------------------------------
  // Shared loader: given a city, pull the latest available
  // dataset record for it and hydrate the whole dashboard
  // (prediction, pollutants, causes, recommendations) from
  // the live backend instead of hardcoded values.
  // -------------------------------------------------------

  async function loadCity(city, preferredStation) {

    setLoading(true);
    setError(null);

    try {

      let station = preferredStation;

      if (!station) {

        const stationData = await getStations(city);

        if (!stationData.stations || stationData.stations.length === 0) {
          setError(`No monitoring data available for "${city}".`);
          setAqi(null);
          return;
        }

        station = stationData.stations[0];

      }

      const recordData = await getRecords(city, station);

      console.log("recordData:", recordData);
      console.log("recordData.records:", recordData.records);

      if (!recordData.records || recordData.records.length === 0) {
          setError(`No dataset records found for ${station}, ${city}.`);
          setAqi(null);
          return;
        }

      const latest = recordData.records[recordData.records.length - 1];

      console.log("latest:", latest);

      const result = await predictFromDataset(
          city,
          station,
          latest.Month,
          latest.Day,
          latest.Hour
        );
      console.log("AQI:", result.predicted_aqi);
      console.log("Forecast:", result.aqi_forecast);
      setAqi(result.predicted_aqi);
      setPollutants(result.pollutants);

      setWeather(result.weather || {});

      setForecast(result.aqi_forecast || []);

      setAqiHistory(result.aqi_history || []);

      console.log("AQI HISTORY:", result.aqi_history);

      setLocation(`${station}, ${result.city}`);

      // Fetch causes and recommendations using the exact
      // 76-feature vector returned by /data/predict.
      console.log("Features length:", result.features.length);
      console.log(result.features);
      
      const [analysis, recommendation] =
        await Promise.all([
            analyseAQI(

    city,

    station,

    result.features

),
            getRecommendations(result.features)
        ]);
      console.log("Analysis:", analysis);

      const peakTime =
    `${result.hour}:00 - ${(result.hour + 1) % 24}:00`;
      

      const topCauses = analysis.source_contribution
        .filter((item) => item.impact === "Increase AQI")
        .slice(0, 4)
        .map(
          (item) =>
            `${item.source} (${item.percentage}% of contribution)`
        );

      setCauses(topCauses);
      setSuggestions(recommendation.recommendations.filter(Boolean));
      setInsights({
    primarySource:
        analysis.source_contribution?.[0]?.source || "Unknown",

    confidence: "High",

    peakTime: peakTime,

    recommendation:
        recommendation.recommendations?.[0] || "No recommendation"
});
    } catch (err) {

      console.error(err);
      setError(err.message || "Unable to fetch AQI data. Please try again.");
      setAqi(null);

    } finally {

      setLoading(false);

    }

  }


  // -------------------------------------------------------
  // Auto-load the citizen's home city (set at signup), if any,
  // so the dashboard isn't empty on first load.
  // -------------------------------------------------------

  useEffect(() => {
    if (user?.city) {
      // Deferred with .then() rather than called directly: loadCity's
      // first line sets state synchronously, and effects shouldn't
      // call setState synchronously in their own body.
      Promise.resolve().then(() => loadCity(user.city));
    }
  }, [user?.city]);


  // -------------------------------------------------------
  // Current Location
  // -------------------------------------------------------

  function getCurrentLocation() {

    navigator.geolocation.getCurrentPosition((position) => {

      console.log(position.coords.latitude);
      console.log(position.coords.longitude);

      // The backend currently indexes air-quality data by
      // city/station rather than raw coordinates, so live
      // geolocation can't be resolved to a station yet.
      setError(
        "Live location lookup isn't available yet. " +
        "Please search for your city instead."
      );

    });

  }


  // -------------------------------------------------------
  // Search City
  // -------------------------------------------------------

  function searchCity() {
  loadCity(city, station);
  }


  // -------------------------------------------------------
  // AQI Status
  // -------------------------------------------------------

  function getAQIStatus(value) {

    if (value <= 50)
      return "Good Air Quality";

    if (value <= 100)
      return "Satisfactory";

    if (value <= 200)
      return "Moderate";

    if (value <= 300)
      return "Poor";

    return "Severe";

  }


  // -------------------------------------------------------
  // AQI CSS Class
  // -------------------------------------------------------

  function getAQIClass(value) {

    if (value <= 50)
      return "good";

    if (value <= 100)
      return "satisfactory";

    if (value <= 200)
      return "moderate";

    if (value <= 300)
      return "poor";

    return "severe";

  }


  // -------------------------------------------------------
  // UI
  // -------------------------------------------------------

  return (

    <div className="dashboard-page">


      {/* Dashboard Header */}

      <div className="dashboard-header">

        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>

          <div>

            <h1>
              🌍 Smart Environmental Dashboard
            </h1>

            <h3>
              Welcome back{user?.name ? `, ${user.name}` : ""} 👋
            </h3>

          </div>

          <button
              className="logout-btn"
              onClick={() => {
                authLogout();
                navigate("/login");
              }}
            >
              Logout
          </button>

        </div>

        <p>
          Real-time Air Quality Monitoring & Environmental Intelligence
        </p>

      </div>


      {/* --------------------------------------------------
          Location Selection
      -------------------------------------------------- */}

      <div className="location-card">

        {!showMap ? (

          <>

            <h2>
              📍 Select Location
            </h2>

            <label style={{ fontWeight: "600", marginBottom: "6px" }}>
              City
            </label>

            <select
              value={city}
              onChange={(e) => {
                const selectedCity = e.target.value;
                setCity(selectedCity);
                setStation(CITY_STATIONS[selectedCity][0]);
              }}
            >

              {Object.keys(CITY_STATIONS).map((cityName) => (
                <option key={cityName} value={cityName}>
                  {cityName}
                </option>
              ))}

            </select>

            <label
              style={{
                fontWeight: "600",
                marginTop: "15px",
                marginBottom: "6px"
              }}
            >
              Station
            </label>

            <select
              value={station}
              onChange={(e) => setStation(e.target.value)}
            >

              {CITY_STATIONS[city].map((stationName) => (
                <option
                  key={stationName}
                  value={stationName}
                >
                  {stationName}
                </option>
              ))}

            </select>

            <button
              onClick={searchCity}
              disabled={loading}
            >
              {loading ? "Loading..." : "Search AQI"}
            </button>

            <button onClick={getCurrentLocation} disabled={loading}>
              Use Current Location
            </button>

            <button
              onClick={() =>
                setShowMap(true)
              }
            >
              Select From Map
            </button>

            {error && (
              <p style={{ color: "#b71c1c", marginTop: "10px" }}>
                {error}
              </p>
            )}

          </>

        ) : (

          <>

            <MapSelector
              onStationFound={(city, station) => {
                setShowMap(false);
                loadCity(city, station);
              }}
            />

            <button
              className="back-button"
              onClick={() =>
                setShowMap(false)
              }
            >
              ← Back to Location Options
            </button>

          </>

        )}

      </div>


      {/* --------------------------------------------------
          AQI Dashboard
      -------------------------------------------------- */}

      <div className="aqi-dashboard">

        {aqi ? (

          <>

            <div className="aqi-header">

              <h2>
                🌍 Air Quality Status
              </h2>

              <p>
                {location || "Selected Location"}
              </p>

            </div>


            {/* AQI Circle */}

            <div
              className={
                `aqi-circle ${getAQIClass(aqi)}`
              }
            >

              <span>
                {aqi}
              </span>

              <small>
                AQI
              </small>

            </div>


            {/* AQI Status */}

            <h2 className="status-text">

              {getAQIStatus(aqi)}

            </h2>


            {/* --------------------------------------------------
                Causes and Suggestions
            -------------------------------------------------- */}

            <div className="dashboard-info">


              {/* Possible Causes */}

              <div className="info-box">

                <h3>
                  🌫 Possible Causes
                </h3>

                <ul>

                  {causes.length > 0 ? (

                    causes.map((cause, i) => (

                      <li key={i}>
                        {cause}
                      </li>

                    ))

                  ) : (

                    <li>
                      Analysis will appear after data is loaded.
                    </li>

                  )}

                </ul>

              </div>


              {/* Suggestions */}

              <div className="info-box">

                <h3>
                  💡 Suggestions
                </h3>

                <ul>

                  {suggestions.length > 0 ? (

                    suggestions.map((item, i) => (

                      <li key={i}>
                        {item}
                      </li>

                    ))

                  ) : (

                    <li>
                      Recommendations will appear after data is loaded.
                    </li>

                  )}

                </ul>

              </div>

            </div>


            {/* --------------------------------------------------
                Pollutant Cards
                Later populated from P1's Dataset API
            -------------------------------------------------- */}

            <div className="pollution-grid">


              {/* PM2.5 */}

              <div className="pollution-card">

                <h3>
                  PM2.5
                </h3>

                <p>

                  {pollutants.pm25 !== null
                    ? `${pollutants.pm25} µg/m³`
                    : "N/A"}

                </p>

              </div>


              {/* PM10 */}

              <div className="pollution-card">

                <h3>
                  PM10
                </h3>

                <p>

                  {pollutants.pm10 !== null
                    ? `${pollutants.pm10} µg/m³`
                    : "N/A"}

                </p>

              </div>


              {/* CO */}

              <div className="pollution-card">

                <h3>
                  CO
                </h3>

                <p>

                  {pollutants.co !== null
                    ? `${pollutants.co} µg/m³`
                    : "N/A"}

                </p>

              </div>


              {/* NO2 */}

              <div className="pollution-card">

                <h3>
                  NO₂
                </h3>

                <p>

                  {pollutants.no2 !== null
                    ? `${pollutants.no2} µg/m³`
                    : "N/A"}

                </p>

              </div>


              {/* SO2 */}

              <div className="pollution-card">

                <h3>
                  SO₂
                </h3>

                <p>

                  {pollutants.so2 !== null
                    ? `${pollutants.so2} µg/m³`
                    : "N/A"}

                </p>

              </div>


              {/* O3 */}

              <div className="pollution-card">

                <h3>
                  O₃
                </h3>

                <p>

                  {pollutants.o3 !== null
                    ? `${pollutants.o3} µg/m³`
                    : "N/A"}

                </p>

              </div>

            </div>

          </>

        ) : (

          <div className="empty-aqi">

            <h2>
              Current AQI
            </h2>

            <p>
              Select location to view air quality.
            </p>

          </div>

        )}

      </div>


      {/* --------------------------------------------------
          Additional Dashboard Components
      -------------------------------------------------- */}

      {aqi && (

        <>

          <div className="dashboard-row">

              <WeatherCard weather={weather} />

              <EnvironmentalInsights
                  weather={weather}
                  pollutants={pollutants}
                   insights={insights}
              />

          </div>


          <AQITrend history={aqiHistory} />


          <div className="dashboard-row">

            

            <AQIForecast 
                forecast={forecast}
            />

          </div>

        </>

      )}

    </div>

  );

}


export default CitizenDashboard;