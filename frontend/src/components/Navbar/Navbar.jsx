import "./Navbar.css";
import { useNavigate } from "react-router-dom";

function Navbar() {
  const navigate = useNavigate();
  return (
    <nav className="navbar">

      <div className="logo">

        <div className="logo-icon">
          AI
        </div>

        <div className="logo-text">
          <h2>AirIQ</h2>
          <p>Urban Intelligence</p>
        </div>

      </div>

      <ul className="nav-links">
        <li><a href="#home">Home</a></li>
        <li><a href="#features">Features</a></li>
        <li><a href="#map">Map</a></li>
        <li><a href="#statistics">Statistics</a></li>
        <li><a href="#about">About</a></li>
        <li><a href="#contact">Contact</a></li>
      </ul>

      <div className="nav-right">

        <button className="login-btn" onClick={() => navigate("/login")}>
          Login 
        </button>

      </div>

    </nav>
  );
}

export default Navbar;