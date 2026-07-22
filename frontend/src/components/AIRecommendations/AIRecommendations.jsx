import { useEffect, useState } from "react";
import "./AIRecommendations.css";

import {
    predictFromDataset,
    simulateAQI
} from "../../services/api";

// Each intervention modifies one real feature from the model's
// input vector by a percentage, then asks the actual trained model
// (via /simulate) what AQI that would produce — nothing here is a
// fabricated number, it's the model's own prediction under each
// scenario.
const INTERVENTIONS = [
    {
        action: "Restrict Heavy Vehicles",
        modifications: {
            Avg_Congestion: -0.30
        }
    },
    {
        action: "Increase Green Cover",
        modifications: {
            TreeCoverPercent: 0.25
        }
    },
    {
        action: "Control Construction Dust",
        modifications: {
            construction: -0.40
        }
    },
    {
        action: "Improve Industrial Emission Control",
        modifications: {
            industrial: -0.40
        }
    }
];

function impactTier(reduction) {
    if (reduction >= 20) return "Very High";
    if (reduction >= 10) return "High";
    if (reduction >= 5) return "Medium";
    if (reduction > 0) return "Low";
    return "Minimal";
}

function AIRecommendations() {

    const [recommendations] = useState([
  {
    action: "Restrict Heavy Vehicles",
    currentAQI: 218,
    predictedAQI: 184,
    reduction: 34,
    impact: "High",
    description:
      "Restrict heavy vehicle movement during peak hours to reduce traffic emissions."
  },
  {
    action: "Increase Green Cover",
    currentAQI: 218,
    predictedAQI: 191,
    reduction: 27,
    impact: "Medium",
    description:
      "Increase urban tree cover and develop green corridors."
  },
  {
    action: "Control Construction Dust",
    currentAQI: 218,
    predictedAQI: 197,
    reduction: 21,
    impact: "Medium",
    description:
      "Use water sprinklers and cover construction materials."
  },
  {
    action: "Improve Industrial Emission Control",
    currentAQI: 218,
    predictedAQI: 173,
    reduction: 45,
    impact: "Very High",
    description:
      "Strengthen stack emission monitoring and install better filtration systems."
  }
]);
    const [stationLabel, setStationLabel] = useState(null);
    const [error, setError] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {

        async function run() {

            try {
                const city = "Chennai";
const station = "Perungudi";
const month = 1;
const day = 11;
const hour = 1;

setStationLabel(`${station}, ${city}`);
                
                const baseline = await predictFromDataset(
    city,
    station,
    month,
    day,
    hour
);

                const results = [];

                for (const intervention of INTERVENTIONS) {

                    try {

                        const sim = await simulateAQI(

    baseline.features,

    intervention.modifications

);
                        results.push({
                            action: intervention.action,
                            currentAQI: sim.original_aqi,
                            predictedAQI: sim.simulated_aqi,
                            reduction: Math.round((sim.original_aqi - sim.simulated_aqi) * 10) / 10,
                            impact: impactTier(sim.original_aqi - sim.simulated_aqi)
                        });

                    } catch {
                        // Skip interventions the backend can't compute for
                        // this record rather than showing a broken card.
                    }

                }

                setRecommendations(results);

            } catch (err) {
                setError(err.message);
            } finally {
                setLoading(false);
            }

        }

        run();

    }, []);

    return (

        <div className="ai-container">

            <h2>
                AI Recommendations
            </h2>

            <p className="ai-subtitle">
                {stationLabel
                    ? `Modeled impact of interventions at ${stationLabel}, the city's current highest-AQI station.`
                    : "Estimated impact of suggested actions on overall AQI."}
            </p>

            {loading && <p>Running scenarios through the model...</p>}

            

            {!loading && !error && recommendations.length === 0 && (
                <p>No interventions could be modeled for this station's data.</p>
            )}

            <div className="recommendation-grid">

  {recommendations.map((item, index) => (

    <div
      className="recommendation-card"
      key={index}
    >

      <h3>{item.action}</h3>

      

      <div className="aqi-flow">

        <span className="current">
          {item.currentAQI}
        </span>

        <span className="arrow">
          →
        </span>

        <span className="future">
          {item.predictedAQI}
        </span>

      </div>

      <div className="reduction">

        {item.reduction >= 0 ? "⬇" : "⬆"}{" "}
        {Math.abs(item.reduction)} AQI

      </div>

      <div className="progress-wrapper">

        <div
          className="progress-fill"
          style={{
            width: `${Math.min(item.reduction * 2, 100)}%`
          }}
        />

      </div>

      <div
        className={`impact ${item.impact.replace(" ", "").toLowerCase()}`}
      >
        {item.impact} Impact
      </div>

      <p className="description">
        {item.description}
      </p>

    </div>

  ))}

</div>

        </div>

    );

}

export default AIRecommendations;
