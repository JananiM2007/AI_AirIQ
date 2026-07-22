import { useNavigate } from "react-router-dom";

import "./AdminDashboard.css";

import AdminSummary from "../../components/AdminSummary/AdminSummary";
import HighRiskZones from "../../components/HighRiskZones/HighRiskZones";
import AIRecommendations from "../../components/AIRecommendations/AIRecommendations";
import LiveAlerts from "../../components/LiveAlerts/LiveAlerts";
import Reports from "../../components/Reports/Reports";

import { useAuth } from "../../context/useAuth";

function AdminDashboard() {
    const navigate = useNavigate();
    const { user, logout } = useAuth();

    return (
        <div className="admin-dashboard">
            {/* Header */}
            <div className="admin-header" style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                <div>
                    <h1>
                        🏛 Urban Environmental Command Center
                    </h1>
                    <p>
                        AI-Powered Decision Support System
                        {user?.name ? ` — ${user.name}` : ""}
                    </p>
                </div>

                <button
                    onClick={() => {
                        logout();
                        navigate("/login");
                    }}
                    style={{
                        background: "transparent",
                        border: "1px solid currentColor",
                        borderRadius: "8px",
                        padding: "8px 16px",
                        cursor: "pointer"
                    }}
                >
                    Logout
                </button>
            </div>

            {/* Summary Cards */}
            <AdminSummary />

            {/* High Risk Zones */}
            <HighRiskZones />


            {/* AI Recommendations */}
            <AIRecommendations />

            {/* What-if Simulator */}
            <div className="simulator-section">
                <h2>
                    🎮 AI What-if Simulator
                </h2>
                <p>
                    Simulate different environmental policies before implementation.
                    Predict their impact on the city's air quality using AI.
                </p>
                <button
                    className="simulator-button"
                    /* FIX: Changed path to the unified simulation-dashboard route */
                    onClick={() => navigate("/simulation-dashboard")}
                >
                    Launch Simulator →
                </button>
            </div>

            <LiveAlerts />
            <Reports />
        </div>
    );
}

export default AdminDashboard;