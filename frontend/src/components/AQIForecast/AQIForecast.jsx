import "./AQIForecast.css";

function AQIForecast({ forecast = [] }) {

    // Dummy data
    // Later replace using API

    function getStatus(aqi) {

    if (aqi <= 50) return "Good";

    if (aqi <= 100) return "Satisfactory";

    if (aqi <= 200) return "Moderate";

    if (aqi <= 300) return "Poor";

    return "Severe";
    }

    function getColor(aqi) {

        if (aqi <= 50) return "good";

        if (aqi <= 100) return "satisfactory";

        if (aqi <= 200) return "moderate";

        if (aqi <= 300) return "poor";

        return "severe";
    }



    return (

        <div className="forecast-card">

            <h2>
                🔮 AQI Forecast
            </h2>

            <p className="forecast-subtitle">
                Predicted air quality for the coming days
            </p>

            <div className="forecast-grid">

                {

                    forecast.map((aqi, index) => (

                        <div

                            key={index}

                            className={`forecast-box ${getColor(aqi)}`}

                        >

                            <h3>
                                {["Today", "Tomorrow", "Day After"][index]}
                            </h3>

                            <div className="forecast-aqi">

                                {aqi}

                            </div>

                            <p>

                                {getStatus(aqi)}

                            </p>

                        </div>

                    ))

                }

            </div>

        </div>

    );

}

export default AQIForecast;