import "./Features.css";

function Features() {

    const features = [

        {
            icon: "🌍",
            title: "Live AQI Monitoring",
            description:
                "Monitor real-time Air Quality Index for cities and selected locations."
        },

        {
            icon: "🗺",
            title: "Interactive Pollution Map",
            description:
                "Visualize pollution hotspots using interactive geospatial maps."
        },

        {
            icon: "📈",
            title: "AQI Prediction",
            description:
                "Forecast future air quality trends using AI and historical data."
        },

        {
            icon: "🤖",
            title: "AI Recommendations",
            description:
                "Receive intelligent suggestions to reduce pollution levels."
        },

        {
            icon: "🏛",
            title: "Administrator Dashboard",
            description:
                "Empower authorities with environmental insights and monitoring tools."
        },

        {
            icon: "🎮",
            title: "What-if Simulator",
            description:
                "Evaluate the impact of different environmental policies before implementation."
        }

    ];

    return (

        <section className="features-section" id="features">

            <h2>

                Powerful Features

            </h2>

            <p className="features-subtitle">

                AirIQ combines Artificial Intelligence, Geospatial Analytics
                and Environmental Monitoring into one intelligent platform.

            </p>

            <div className="features-grid">

                {

                    features.map((feature, index) => (

                        <div
                            className="feature-card"
                            key={index}
                        >

                            <div className="feature-icon">

                                {feature.icon}

                            </div>

                            <h3>

                                {feature.title}

                            </h3>

                            <p>

                                {feature.description}

                            </p>

                        </div>

                    ))

                }

            </div>

        </section>

    );

}

export default Features;