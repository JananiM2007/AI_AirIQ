import { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./AdminLogin.css";

import { useAuth } from "../../context/useAuth";

function AdminLogin() {

    const navigate = useNavigate();
    const { login } = useAuth();

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState(null);
    const [loading, setLoading] = useState(false);

    async function handleSubmit(e) {

        e.preventDefault();
        setError(null);
        setLoading(true);

        try {

            const user = await login({ email, password });

            if (user.role !== "admin") {
                setError("This account does not have administrator access.");
                return;
            }

            navigate("/admin-dashboard");

        } catch (err) {
            setError(err.message || "Login failed. Please try again.");
        } finally {
            setLoading(false);
        }

    }

    return (

        <div className="admin-login-page">

            <div className="admin-login-card">

                <h1>🏛 Administrator Login</h1>

                <p>Urban Environmental Command Center</p>

                <form onSubmit={handleSubmit}>

                    <input
                        type="email"
                        placeholder="Administrator Email"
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
                        autoComplete="current-password"
                        required
                    />

                    {error && (
                        <p style={{ color: "#ffb3b3", fontSize: "14px" }}>
                            {error}
                        </p>
                    )}

                    <button type="submit" disabled={loading}>
                        {loading ? "Verifying..." : "Login"}
                    </button>

                </form>

                <small>
                    Authorized Personnel Only. Admin accounts are provisioned
                    separately and cannot be self-registered.
                </small>

            </div>

        </div>

    );

}

export default AdminLogin;
