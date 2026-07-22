import { useState, useEffect } from "react";
import {
  getHighRiskZones,
  predictFromDataset
} from "../services/api";

const PARAMETER_CONFIG = {
  industrial: {
    title: "Industrial Mitigation",
    feature: "industrial",
    weight: 0.35,
    unit: "share of land use"
  },
  traffic: {
    title: "Traffic Reduction",
    feature: "Avg_Congestion",
    weight: 0.30,
    unit: "congestion index"
  },
  road: {
    title: "Road Density Reduction",
    feature: "Road_Density",
    weight: 0.20,
    unit: "km/km²"
  },
  construction: {
    title: "Construction Closing",
    feature: "construction",
    weight: 0.15,
    unit: "share of land use"
  }
};

function getCategory(aqi) {

  if (aqi <= 50) return "Good";

  if (aqi <= 100) return "Satisfactory";

  if (aqi <= 200) return "Moderate";

  if (aqi <= 300) return "Poor";

  return "Severe";

}

export default function WhatIfSimulation() {

  const [baseline, setBaseline] = useState(null);

  const [sliders, setSliders] = useState({
    industrial: 0,
    traffic: 0,
    road: 0,
    construction: 0
  });

  const [loading, setLoading] = useState(true);

  useEffect(() => {

    async function loadBaseline() {

      try {

        const { zones } = await getHighRiskZones(1);

        const worst = zones[0];

        const record = await predictFromDataset(
          worst.city,
          worst.station,
          worst.month,
          worst.day,
          worst.hour
        );

        setBaseline({
          city: worst.city,
          station: worst.station,
          originalAQI: record.predicted_aqi,
          raw_features: record.raw_features
        });

      } catch (err) {

        console.log(err);

      } finally {

        setLoading(false);

      }

    }

    loadBaseline();

  }, []);

  if (loading) {

    return <h3>Loading...</h3>;

  }

  const totalReduction =

    sliders.industrial * PARAMETER_CONFIG.industrial.weight +

    sliders.traffic * PARAMETER_CONFIG.traffic.weight +

    sliders.road * PARAMETER_CONFIG.road.weight +

    sliders.construction * PARAMETER_CONFIG.construction.weight;

  const reductionAQI = totalReduction * 0.6;

  const simulatedAQI = Math.max(

    baseline.originalAQI - reductionAQI,

    35

  ).toFixed(2);

  const reducedBy = (
    baseline.originalAQI - simulatedAQI
  ).toFixed(2);

  let recommendation = "";

  if (reducedBy > 40)

    recommendation =
      "Excellent mitigation strategy. Major AQI reduction predicted.";

  else if (reducedBy > 20)

    recommendation =
      "Moderate improvement expected with these interventions.";

  else if (reducedBy > 5)

    recommendation =
      "Small improvement detected.";

  else

    recommendation =
      "The selected controls have minimal impact.";

  return (

    <div className="simulation-workspace">

      <p style={{marginBottom:20,color:"#555"}}>

        Simulating from

        <strong>

          {" "}
          {baseline.station},

          {" "}
          {baseline.city}

        </strong>

        {" "}— Current AQI

        {" "}

        <strong>{baseline.originalAQI}</strong>

      </p>

      <div className="simulation-grid-header">

        <span>Control Parameter</span>

        <span>Reduction Applied</span>

        <span style={{textAlign:"right"}}>

          Current Value

        </span>

      </div>

      <div className="simulation-rows-container">

        {

          Object.entries(PARAMETER_CONFIG).map(([key,item])=>(

            <div
              className="simulation-grid-row"
              key={key}
            >

              <div className="param-info-col">

                <span className="param-title">

                  {item.title}

                </span>

              </div>

              <div className="param-slider-col">

                <input

                  type="range"

                  min="0"

                  max="100"

                  value={sliders[key]}

                  className="modern-slider"

                  onChange={(e)=>

                    setSliders({

                      ...sliders,

                      [key]:Number(e.target.value)

                    })

                  }

                />

                <span className="param-value-badge">

                  {sliders[key]}%

                </span>

              </div>

              <div
                className="param-duration-col"
                style={{textAlign:"right"}}
              >

                {

                  baseline.raw_features?.[item.feature]?.toFixed(2)

                }

                {" "}

                {item.unit}

              </div>

            </div>

          ))

        }

      </div>

      <div className="live-results-panel">

        <div className="metrics-box">

          <div className="metric-card">

            <span className="metric-label">

              Current AQI

            </span>

            <span className="metric-value">

              {baseline.originalAQI}

            </span>

          </div>

          <div className="metric-card">

            <span className="metric-label">

              Simulated AQI

            </span>

            <span className="metric-value">

              {simulatedAQI}

              <span
                className="aqi-tag"
                style={{
                  marginLeft:10,
                  color:"#2e7d32"
                }}
              >

                ({getCategory(Number(simulatedAQI))})

              </span>

            </span>

          </div>

        </div>

        <div
          style={{
            marginTop:20,
            background:"#f1f8e9",
            padding:15,
            borderRadius:10
          }}
        >

          <h3>

            🧠 Model Insight

          </h3>

          <p>

            AQI Reduced by

            <strong>

              {" "}

              {reducedBy}

            </strong>

            {" "}points.

            {recommendation}

          </p>

        </div>

      </div>

    </div>

  );

}