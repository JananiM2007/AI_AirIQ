import { useEffect, useState } from "react";
import "./HighRiskZones.css";

import { getHighRiskZones } from "../../services/api";

function getClass(aqi){

    if(aqi<=50) return "good";

    if(aqi<=100) return "satisfactory";

    if(aqi<=200) return "moderate";

    if(aqi<=300) return "poor";

    return "severe";

}

function HighRiskZones() {

    const [zones, setZones] = useState([]);
    const [error, setError] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {

        getHighRiskZones(5)
            .then((data) => setZones(data.zones))
            .catch((err) => setError(err.message))
            .finally(() => setLoading(false));

    }, []);

    return(

        <div className="risk-container">

            <h2>
                🚨 High Risk Zones
            </h2>

            {loading && <p>Loading current risk zones...</p>}

            {error && (
                <p style={{ color: "#c62828" }}>
                    Unable to load high risk zones: {error}
                </p>
            )}

            {!loading && !error && (

                <table>

                    <thead>

                        <tr>

                            <th>Area</th>

                            <th>City</th>

                            <th>AQI</th>

                            <th>Status</th>

                        </tr>

                    </thead>

                    <tbody>

                        {

                            zones.map((zone,index)=>(

                                <tr key={index}>

                                    <td>{zone.station}</td>

                                    <td>{zone.city}</td>

                                    <td>{zone.aqi}</td>

                                    <td>

                                        <span className={getClass(zone.aqi)}>

                                            {zone.category}

                                        </span>

                                    </td>

                                </tr>

                            ))

                        }

                    </tbody>

                </table>

            )}

        </div>

    );

}

export default HighRiskZones;
