import "./Hero.css";
import { useNavigate } from "react-router-dom";

function Hero() {
  const navigate = useNavigate();

  return (
    <section className="hero">
      <div className="hero-content">
        <span className="hero-tag">AI Powered Smart City Platform</span>

        <h1>
          Urban Air Quality <br /> Intelligence Platform
        </h1>

        <p className="hero-description">
          Predict future AQI. Explain pollution sources. Simulate policy decisions. Help governments build healthier cities.
        </p>

        <div className="hero-buttons">
          <button className="primary-btn" onClick={() => navigate("/login")}>
            Explore Platform
          </button>
        </div>
      </div>

      
    </section>
  );
}

export default Hero;