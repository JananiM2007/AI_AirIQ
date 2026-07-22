import { useState, useMemo } from "react";

export default function CostImpact({ baselineAQI = 180 }) {
  const CITY_BUDGET = 500000;

  // 2. List of Real-World Policies
  const [policies, setPolicies] = useState([
    {
      id: "transit",
      name: "Free Public Transit Incentives",
      description: "Subsidize clean city buses and trains to decrease private vehicle emissions.",
      cost: 120000,
      friction: 5, // low friction, people love free transit
      aqiImpact: 18,
      active: false,
    },
    {
      id: "oddeven",
      name: "Odd-Even Vehicle Rationing",
      description: "Allow cars with odd/even license plates on alternating days.",
      cost: 15000,
      friction: 75, // high friction, very annoying for citizens
      aqiImpact: 22,
      active: false,
    },
    {
      id: "sprinklers",
      name: "Anti-Smog Water Sprinklers",
      description: "Deploy high-rise mist cannons to force PM10 dust down.",
      cost: 45000,
      friction: 10,
      aqiImpact: 10,
      active: false,
    },
    {
      id: "industrial",
      name: "Mandatory Factory Downtime",
      description: "Enforce a temporary 12-hour production freeze on local heavy industries.",
      cost: 250000,
      friction: 50, // hurts business owners
      aqiImpact: 35,
      active: false,
    },
  ]);

  const togglePolicy = (id) => {
    setPolicies((prev) =>
      prev.map((p) => (p.id === id ? { ...p, active: !p.active } : p))
    );
  };

  // 3. Real-Time Calculation Engine
  const metrics = useMemo(() => {
    let totalSpent = 0;
    let totalFriction = 0;
    let totalAqiImpact = 0;

    policies.forEach((p) => {
      if (p.active) {
        totalSpent += p.cost;
        totalFriction += p.friction;
        totalAqiImpact += p.aqiImpact;
      }
    });

    // Clamp friction at 100%
    const citizenApproval = Math.max(100 - totalFriction, 0);
    const finalAQI = Math.max(Math.round(baselineAQI * (1 - totalAqiImpact / 100)), 35);
    const aqiDrop = baselineAQI - finalAQI;

    // Societal Health Formulas (Dynamic approximations based on AQI drop)
    const hospitalAdmissionsSaved = Math.round(aqiDrop * 1.4);
    const asthmaCasesPrevented = Math.round(aqiDrop * 4.2);
    const healthcareDollarsSaved = hospitalAdmissionsSaved * 3500 + asthmaCasesPrevented * 150;

    return {
      totalSpent,
      citizenApproval,
      finalAQI,
      hospitalAdmissionsSaved,
      asthmaCasesPrevented,
      healthcareDollarsSaved,
      budgetExceeded: totalSpent > CITY_BUDGET,
    };
  }, [policies, baselineAQI]);

  return (
    <div className="simulation-workspace">
      {/* City Budget Status Bar */}
      <div className="budget-status-card">
        <div className="status-header">
          <span>Municipal Budget Spent: <strong>${metrics.totalSpent.toLocaleString()}</strong> / ${CITY_BUDGET.toLocaleString()}</span>
          <span style={{ color: metrics.citizenApproval < 50 ? "#d32f2f" : "var(--primary-green)" }}>
            Public Approval Rating: <strong>{metrics.citizenApproval}%</strong>
          </span>
        </div>
        <div className="progress-bar-container">
          <div 
            className={`progress-bar-fill ${metrics.budgetExceeded ? "danger-bar" : ""}`} 
            style={{ width: `${Math.min((metrics.totalSpent / CITY_BUDGET) * 100, 100)}%` }}
          />
        </div>
        {metrics.budgetExceeded && (
          <p className="budget-warning">⚠️ WARNING: Your policy combination has exceeded the city's available fiscal budget!</p>
        )}
      </div>

      {/* Policy Action Selector Grid */}
      <h3 style={{ color: "var(--dark-green)", marginTop: "30px", marginBottom: "15px" }}>Select Mitigation Strategies</h3>
      <div className="policy-cards-grid">
        {policies.map((p) => (
          <div 
            key={p.id} 
            className={`policy-action-card ${p.active ? "active-policy" : ""}`}
            onClick={() => togglePolicy(p.id)}
          >
            <div className="policy-checkbox">
              <input type="checkbox" checked={p.active} readOnly />
            </div>
            <div className="policy-details">
              <h4>{p.name}</h4>
              <p>{p.description}</p>
              <div className="policy-meta-row">
                <span>Cost: <strong>${p.cost.toLocaleString()}</strong></span>
                <span>Friction: <strong style={{color: p.friction > 40 ? "#d32f2f" : "#f57c00"}}>{p.friction}%</strong></span>
                <span className="impact-text">Impact: <strong>-{p.aqiImpact}% AQI</strong></span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Real-time Societal & Health Impact Panel */}
      <div className="live-results-panel" style={{ marginTop: "35px" }}>
        <h3 style={{ color: "var(--dark-green)", marginBottom: "5px" }}>🌟 Societal Health ROI</h3>
        <p style={{ color: "#666", margin: "0 0 20px 0", fontSize: "0.95rem" }}>
          See how your choices directly relieve strain on local public medical facilities:
        </p>
        
        <div className="metrics-box">
          <div className="metric-card">
            <span className="metric-label">Estimated Healthcare Savings</span>
            <span className="metric-value reduction-glow">
              ${metrics.healthcareDollarsSaved.toLocaleString()}
            </span>
            <span className="metric-subtext">Direct public & private savings</span>
          </div>

          <div className="metric-card">
            <span className="metric-label">Projected Air Quality</span>
            <span className="metric-value">
              {metrics.finalAQI}
              <span className="aqi-tag" style={{
                color: metrics.finalAQI > 150 ? "#d32f2f" : metrics.finalAQI > 100 ? "#f57c00" : "#388e3c"
              }}>
                ({metrics.finalAQI > 150 ? "Poor" : metrics.finalAQI > 100 ? "Moderate" : "Healthy"})
              </span>
            </span>
            <span className="metric-subtext">Baseline City AQI was {baselineAQI}</span>
          </div>
        </div>

        <div className="health-details-row">
          <div className="health-detail">
            <span className="health-num">{metrics.hospitalAdmissionsSaved}</span>
            <span className="health-text">Emergency ER Hospitalizations Avoided</span>
          </div>
          <div className="health-detail">
            <span className="health-num">{metrics.asthmaCasesPrevented}</span>
            <span className="health-text">Acute Pediatric Asthma Incidents Prevented</span>
          </div>
        </div>
      </div>
    </div>
  );
}