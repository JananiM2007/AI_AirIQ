import "./About.css";

function About() {

    return (

        <section className="about-section" id="about">

            <div className="about-content">

                <div className="about-text">

                    <h2>
                        About AirIQ
                    </h2>

                    <p>
                        AirIQ is an AI-powered Urban Environmental Intelligence platform
                        designed to monitor, analyze, and improve air quality across
                        cities. By integrating real-time environmental data,
                        geospatial analytics, and artificial intelligence,
                        AirIQ provides meaningful insights for both citizens and
                        government authorities.
                    </p>

                    <p>
                        Citizens can monitor air quality, explore pollution hotspots,
                        and receive health recommendations based on current AQI levels.
                        Government authorities gain access to pollution heatmaps,
                        AI-powered recommendations, and decision-support tools to
                        implement effective pollution control strategies and build
                        healthier, more sustainable cities.
                    </p>

                    <div className="about-highlights">

                        <div className="highlight-card">

                            <h3>🎯 Mission</h3>

                            <p>
                                To empower citizens and city administrators with
                                intelligent environmental insights that promote
                                cleaner air and healthier communities.
                            </p>

                        </div>

                        <div className="highlight-card">

                            <h3>🌱 Vision</h3>

                            <p>
                                To create sustainable smart cities through
                                AI-driven environmental monitoring,
                                predictive analytics, and informed
                                decision-making.
                            </p>

                        </div>

                    </div>

                </div>

            </div>

        </section>

    );

}

export default About;