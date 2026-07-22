import { useState } from "react";
import "./Reports.css";

import {
    getMapStations,
    getHighRiskZones,
    getLiveAlerts,
    getCitySummary
} from "../../services/api";

// Converts an array of flat objects into a CSV string and triggers
// a real browser download — no fabricated report content, this is
// literally the JSON the backend returned, reshaped into CSV.
function downloadAsCSV(filename, rows) {

    if (!rows || rows.length === 0) {
        alert("No data available to export right now.");
        return;
    }

    const headers = Object.keys(rows[0]);

    const csvLines = [
        headers.join(","),
        ...rows.map((row) =>
            headers.map((h) => JSON.stringify(row[h] ?? "")).join(",")
        )
    ];

    const blob = new Blob([csvLines.join("\n")], { type: "text/csv" });
    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    URL.revokeObjectURL(url);
}

function Reports() {

    const [busy, setBusy] = useState(null);

    async function handleExport(type) {

        setBusy(type);

        try {

            if (type === "stations") {
                const data = await getMapStations();
                downloadAsCSV("station_snapshot.csv", data.stations);
            }

            if (type === "high-risk") {
                const data = await getHighRiskZones(10);
                downloadAsCSV("high_risk_zones.csv", data.zones);
            }

            if (type === "alerts") {
                const data = await getLiveAlerts(20, 100);
                downloadAsCSV("live_alerts.csv", data.alerts);
            }

            if (type === "summary") {
                const data = await getCitySummary();
                downloadAsCSV("city_summary.csv", [data]);
            }

        } catch (err) {
            alert(`Export failed: ${err.message}`);
        } finally {
            setBusy(null);
        }

    }

    return (

        <div className="reports-container">

            <h2>📄 Reports & Data Export</h2>

            <p>
                Download live environmental data as CSV for further analysis.
            </p>

            <div className="reports-grid">

                <div className="report-card">

                    <h3>📡 Station Snapshot</h3>

                    <p>
                        Current AQI for every monitored station.
                    </p>

                    <button
                        onClick={() => handleExport("stations")}
                        disabled={busy === "stations"}
                    >
                        {busy === "stations" ? "Preparing..." : "Download"}
                    </button>

                </div>

                <div className="report-card">

                    <h3>🚨 High Risk Zones</h3>

                    <p>
                        Top 10 stations by current AQI.
                    </p>

                    <button
                        onClick={() => handleExport("high-risk")}
                        disabled={busy === "high-risk"}
                    >
                        {busy === "high-risk" ? "Preparing..." : "Download"}
                    </button>

                </div>

                <div className="report-card">

                    <h3>🔔 Live Alerts</h3>

                    <p>
                        Stations currently above the alert threshold.
                    </p>

                    <button
                        onClick={() => handleExport("alerts")}
                        disabled={busy === "alerts"}
                    >
                        {busy === "alerts" ? "Preparing..." : "Download"}
                    </button>

                </div>

                <div className="report-card">

                    <h3>📊 City Summary</h3>

                    <p>
                        Average AQI, alert count, and risk level.
                    </p>

                    <button
                        onClick={() => handleExport("summary")}
                        disabled={busy === "summary"}
                    >
                        {busy === "summary" ? "Preparing..." : "Export"}
                    </button>

                </div>

            </div>

        </div>

    );

}

export default Reports;
