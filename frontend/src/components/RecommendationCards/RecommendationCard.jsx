import { useEffect, useState } from "react";
import { simulateAQI } from "../../services/api";
import "./RecommendationCards.css";

export default function RecommendationCards({ features }) {

    const [loading, setLoading] = useState(false);

    const [results, setResults] = useState([]);

    useEffect(() => {

        if (!features || features.length !== 76)
            return;

        loadRecommendations();

    }, [features]);

    async function loadRecommendations() {

        setLoading(true);

        try {

            const policies = [

                {
                    title: "Restrict Heavy Vehicles",

                    modifications: {

                        Road_Density: 0.75

                    }

                },

                {

                    title: "Increase Green Cover",

                    modifications: {

                        NDVI: 0.80

                    }

                },

                {

                    title: "Control Construction Dust",

                    modifications: {

                        BuiltUpPercent: -0.25

                    }

                },

                {

                    title: "Improve Industrial Emission Control",

                    modifications: {

                        industrial: -0.40

                    }

                }

            ];

            const response = await Promise.all(

                policies.map(async (policy) => {

                    const res = await simulateAQI(

                        features,

                        policy.modifications

                    );

                    return {

                        title: policy.title,

                        ...res

                    };

                })

            );

            setResults(response);

        }

        catch (err) {

            console.log(err);

        }

        setLoading(false);

    }

    if (loading)

        return <h3>Loading recommendations...</h3>;

    return (

        <div className="recommendation-section">

            <h2>

                AI Recommendations

            </h2>

            <div className="recommendation-grid">

                {

                    results.map((item, index) => (

                        <div
                            key={index}
                            className="recommendation-card"
                        >

                            <h3>

                                {item.title}

                            </h3>

                            <div className="aqi-values">

                                <span className="before">

                                    {item.original_aqi}

                                </span>

                                →

                                <span className="after">

                                    {item.simulated_aqi}

                                </span>

                            </div>

                            <div className="difference">

                                ↓ {item.difference} AQI

                            </div>

                            <p>

                                {item.impact}

                            </p>

                            <small>

                                {item.recommendation}

                            </small>

                        </div>

                    ))

                }

            </div>

        </div>

    );

}