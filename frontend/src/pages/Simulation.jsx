import { useNavigate } from "react-router-dom";

function Simulation() {

    const navigate = useNavigate();

    return (

        <div className="home">

            <h1>Simulation</h1>

            <div className="cardContainer">

                <div
                    className="mainCard"
                    onClick={() => navigate("/whatif")}
                >
                    <h2>What-If Simulation</h2>

                    <p>
                        Simulate traffic, industrial and construction
                        changes to estimate AQI improvement.
                    </p>
                </div>

                <div
                    className="mainCard"
                    onClick={() => navigate("/costimpact")}
                >
                    <h2>Cost vs Impact</h2>

                    <p>
                        Compare pollution control measures using
                        estimated cost and expected AQI improvement.
                    </p>

                </div>

            </div>

        </div>

    );

}

export default Simulation;