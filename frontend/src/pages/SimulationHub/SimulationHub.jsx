import { useState } from "react";
// Linked your dedicated stylesheet directly from your styles directory
import "../../styles/simulation.css";

// Step out of SimulationHub and import your sub-pages directly from the pages directory
import WhatIfSimulation from "../WhatIfSimulation";
import CostImpact from "../CostImpact";

function SimulationHub() {
  // 'dashboard', 'what-if', or 'cost-impact'
  const [currentView, setCurrentView] = useState("dashboard");

  return (
    <div className="simulation-container">
      {/* Back Button */}
      {currentView !== "dashboard" && (
        <button className="back-btn" onClick={() => setCurrentView("dashboard")}>
          ← Back to Dashboard
        </button>
      )}

      {/* --- DASHBOARD VIEW --- */}
      {currentView === "dashboard" && (
        <>
          <header className="simulation-header">
            <h1>Simulation Dashboard</h1>
            <p>Select a tool below to begin your analysis</p>
          </header>

          <div className="interactive-grid">
            <div className="interactive-card clickable" onClick={() => setCurrentView("what-if")}>
              <h2>What-If Simulation</h2>
              <p className="card-description">
                Simulate traffic, industrial, and construction changes to estimate AQI improvement.
              </p>
              <span className="action-text">Open Tool →</span>
            </div>

            <div className="interactive-card clickable" onClick={() => setCurrentView("cost-impact")}>
              <h2>Cost vs Impact</h2>
              <p className="card-description">
                Compare pollution control measures using estimated cost and expected AQI improvement.
              </p>
              <span className="action-text">Open Tool →</span>
            </div>
          </div>
        </>
      )}

      {/* --- INSIDE WHAT-IF SIMULATION --- */}
      {currentView === "what-if" && (
        <div className="inner-view-panel">
          <header className="view-header">
            <h1>What-If Simulation</h1>
            <p>Adjust environmental factors to model future AQI scenarios.</p>
          </header>
          <div className="inner-content">
            <WhatIfSimulation />
          </div>
        </div>
      )}

      {/* --- INSIDE COST VS IMPACT --- */}
      {currentView === "cost-impact" && (
        <div className="inner-view-panel">
          <header className="view-header">
            <h1>Cost vs Impact Analysis</h1>
            <p>Evaluate budgets against targeted ambient air improvements.</p>
          </header>
          <div className="inner-content">
            <CostImpact />
          </div>
        </div>
      )}
    </div>
  );
}

export default SimulationHub;