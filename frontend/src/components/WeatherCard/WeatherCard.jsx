import "./WeatherCard.css";

function WeatherCard({ weather }) {

    return (

        <div className="weather-card">

            <h2>🌦 Current Weather</h2>

            <div className="weather-grid">

                <div className="weather-box">
                    <span className="icon">🌡</span>
                    <h3>Temperature</h3>
                    <p>{weather?.temperature ?? "--"} °C</p>
                </div>

                <div className="weather-box">
                    <span className="icon">💧</span>
                    <h3>Humidity</h3>
                    <p>{weather?.humidity ?? "--"} %</p>
                </div>

                <div className="weather-box">
                    <span className="icon">💨</span>
                    <h3>Wind Speed</h3>
                    <p>{weather?.wind_speed ?? "--"} m/s</p>
                </div>

                <div className="weather-box">
                    <span className="icon">☁</span>
                    <h3>Condition</h3>
                    <p>
                        {weather?.rainfall > 0 ? "🌧 Rainy" : "☀ Clear"}
                    </p>
                </div>

            </div>

        </div>

    );

}

export default WeatherCard;