import { useEffect, useState } from "react";
import "./LiveAlerts.css";

import { getLiveAlerts } from "../../services/api";

function getIcon(level){

    if(level==="critical") return "🔴";

    if(level==="warning") return "🟠";

    return "🟢";

}

function LiveAlerts() {

    const [alerts, setAlerts] = useState([]);
    const [error, setError] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {

        getLiveAlerts(6, 150)
            .then((data) => setAlerts(data.alerts))
            .catch((err) => setError(err.message))
            .finally(() => setLoading(false));

    }, []);

    return(

        <div className="alerts-container">

            <h2>🚨 Environmental Alerts</h2>

            {loading && <p>Checking current conditions...</p>}

            {error && (
                <p style={{ color: "#c62828" }}>
                    Unable to load alerts: {error}
                </p>
            )}

            {!loading && !error && alerts.length === 0 && (
                <p>No stations are currently above the alert threshold. 🎉</p>
            )}

            <div className="alerts-list">

                {

                    alerts.map((alert,index)=>(

                        <div
                            key={index}
                            className={`alert-card ${alert.level}`}
                        >

                            <div className="alert-left">

                                <div className="alert-icon">

                                    {getIcon(alert.level)}

                                </div>

                            </div>

                            <div className="alert-content">

                                <h3>

                                    {alert.area}, {alert.city}

                                </h3>

                                <p>

                                    {alert.message}

                                </p>

                            </div>

                            <div className="alert-time">

                                AQI {alert.aqi}

                            </div>

                        </div>

                    ))

                }

            </div>

        </div>

    );

}

export default LiveAlerts;
