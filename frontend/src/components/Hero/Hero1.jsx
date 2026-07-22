import  { useState } from "react";
import "./Hero.css";
import IndiaMap from "../Map/IndiaMap"; // Fix: '../' steps out of the Hero folder into components/Map

function Hero1() {


  // State to hold active station data clicked on map
  const [selectedStation, setSelectedStation] = useState({
    stationName: "Select a Station",
    aqi: 64,
  });

  return (
    <section className="hero1">
      

      <div className="hero-map" style={{ position: "relative", width: "100%", height: "480px" }}>
        {/* Pass state updater callback to IndiaMap */}
        <IndiaMap onStationSelect={(details) => setSelectedStation(details)} />

  

        <div className="floating aqi">
          <p>AQI</p>
          <h3>{selectedStation.aqi}</h3>
        </div>

        <div className="floating station">
          <p>Station</p>
          <h3 style={{ whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
            {selectedStation.stationName}
          </h3>
        </div>
      </div>
    </section>
  );
}

export default Hero1;