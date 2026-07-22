import { useEffect, useState } from "react";
import "./AdminSummary.css";

import { getCitySummary } from "../../services/api";

function riskColor(riskLevel) {
    switch (riskLevel) {
        case "Low": return "green";
        case "Medium": return "orange";
        case "High": return "red";
        case "Severe": return "red";
        default: return "blue";
    }
}

function AdminSummary() {

    const [summary, setSummary] = useState(null);
    const [error, setError] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {

        getCitySummary()
            .then(setSummary)
            .catch((err) => setError(err.message))
            .finally(() => setLoading(false));

    }, []);

    if (loading) {
        return <div className="summary-grid">Loading city-wide summary...</div>;
    }

    if (error || !summary) {
        return (
            <div className="summary-grid">
                <p style={{ color: "#c62828" }}>
                    Unable to load summary: {error || "no data"}
                </p>
            </div>
        );
    }

    const cards = [

        {
            title: "Average AQI",
            value: String(summary.average_aqi),
            icon: "🌍",
            color: "green"
        },

        {
            title: "Active Alerts",
            value: String(summary.active_alerts),
            icon: "🚨",
            color: "red"
        },

        {
            title: "Monitoring Stations",
            value: String(summary.station_count),
            icon: "📡",
            color: "blue"
        },

        {
            title: "AI Risk Level",
            value: summary.risk_level,
            icon: "🤖",
            color: riskColor(summary.risk_level)
        }

    ];

    return (

        <div className="summary-grid">

            {

                cards.map((card,index)=>(

                    <div
                        key={index}
                        className={`summary-card ${card.color}`}
                    >

                        <div className="summary-icon">
                            {card.icon}
                        </div>

                        <h3>{card.title}</h3>

                        <h2>{card.value}</h2>

                    </div>

                ))

            }

        </div>

    );

}

export default AdminSummary;
