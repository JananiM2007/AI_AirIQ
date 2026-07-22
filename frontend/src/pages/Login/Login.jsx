import { useNavigate } from "react-router-dom";
import "./Login.css";

function Login() {

    const navigate = useNavigate();

    return (
        <div className="login-page">

            <div className="login-container">

                <h1>Welcome to AirIQ</h1>

                <p className="subtitle">
                    Intelligent Urban Air Quality Management System
                </p>


                <h2>Continue as</h2>


                <div className="login-cards">


                    {/* Citizen Card */}

                    <div className="role-card">

                        <div className="icon">
                            👤
                        </div>

                        <h3>Citizen</h3>

                        <p>
                            Get personalized AQI alerts,
                            health recommendations and
                            smart route suggestions.
                        </p>


                        <button
                        onClick={() => navigate("/citizen-login")}
                        >
                            Continue
                        </button>

                    </div>



                    {/* Admin Card */}

                    <div className="role-card">

                        <div className="icon">
                            🏛
                        </div>

                        <h3>Administrator</h3>

                        <p>
                            Authorized personnel access
                            for city monitoring and
                            decision making.
                        </p>


                        <button
                        onClick={() => navigate("/admin-login")}
                        >
                            Login
                        </button>

                    </div>


                </div>

            </div>

        </div>
    );
}


export default Login;