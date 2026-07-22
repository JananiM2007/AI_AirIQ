import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from "chart.js";

import { Line } from "react-chartjs-2";

import "./AQITrend.css";

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

function AQITrend({ history = [] }) {

  const data = {
    labels: [
      "Day 1",
      "Day 2",
      "Day 3",
      "Day 4",
      "Day 5",
      "Day 6",
      "Day 7"
    ],

    datasets: [
      {
        label: "AQI",

        data: history,

        borderColor: "#1976d2",

        backgroundColor: "rgba(25,118,210,0.15)",

        fill: true,

        tension: 0.4,

        pointRadius: 5,

        pointHoverRadius: 8,

        pointBackgroundColor: "#1976d2",
      },
    ],
  };


  const options = {

    responsive: true,

    maintainAspectRatio: false,

    plugins: {

      legend: {

        display: false,

      },

      title: {

        display: true,

        text: "AQI Trend (Last 7 Days)",

        font: {

          size: 20,

        },

      },

    },



    scales: {

      y: {

        beginAtZero: true,

        suggestedMax: 120,

      },

    },

  };



  return (

    <div className="trend-card">

      <Line

        data={data}

        options={options}

      />
      <div className="trend-summary">

      <div className="summary-box">
          <h3>Highest</h3>
          <p>
          {
          history.length > 0 
          ? Math.max(...history)
          : 0
          }
          </p>
      </div>

      <div className="summary-box">
          <h3>Average</h3>
          <p>
          {
            history.length > 0
            ? (
                history.reduce((a,b)=>a+b,0) / history.length
              ).toFixed(1)
            : 0
          } 
          </p>
      </div>

      <div className="summary-box">
          <h3>Lowest</h3>
          <p>
          {
            history.length > 0
            ? Math.min(...history)
            : 0
          }  
          </p>
      </div>

  </div>

      </div>

  );

}

export default AQITrend;