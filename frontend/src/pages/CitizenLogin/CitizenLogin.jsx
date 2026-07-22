import { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./CitizenLogin.css";

import { useAuth } from "../../context/useAuth";

function CitizenLogin() {

  const navigate = useNavigate();
  const { login, signup } = useAuth();

  const [mode, setMode] = useState("login"); // "login" | "signup"

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [city, setCity] = useState("");

  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {

    e.preventDefault();
    setError(null);
    setLoading(true);

    try {

      if (mode === "login") {
        await login({ email, password });
      } else {
        await signup({ name, email, password, city, role: "citizen" });
      }

      navigate("/citizen-dashboard");

    } catch (err) {
      setError(err.message || "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }

  }

  return (

    <div className="citizen-page">

      <div className="citizen-login-box">

        <h1>👤 Citizen Portal</h1>

        <p className="welcome">
          Monitor your air quality and protect your health
        </p>

        <form onSubmit={handleSubmit}>

          {mode === "signup" && (
            <input
              type="text"
              placeholder="Full Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          )}

          <input
            type="email"
            placeholder="Email Address"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="email"
            required
          />

          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete={mode === "login" ? "current-password" : "new-password"}
            minLength={mode === "signup" ? 8 : undefined}
            required
          />

          {mode === "signup" && (
            <input
              type="text"
              placeholder="City (optional)"
              value={city}
              onChange={(e) => setCity(e.target.value)}
            />
          )}

          {error && (
            <p style={{ color: "#c62828", fontSize: "14px", marginTop: "6px" }}>
              {error}
            </p>
          )}

          <button type="submit" disabled={loading}>
            {loading
              ? "Please wait..."
              : mode === "login" ? "Login" : "Create Account"}
          </button>

        </form>

        <p
          className="register"
          style={{ cursor: "pointer" }}
          onClick={() => {
            setError(null);
            setMode(mode === "login" ? "signup" : "login");
          }}
        >
          {mode === "login"
            ? "New citizen? Create account"
            : "Already have an account? Login"}
        </p>

      </div>

    </div>

  );

}

export default CitizenLogin;
