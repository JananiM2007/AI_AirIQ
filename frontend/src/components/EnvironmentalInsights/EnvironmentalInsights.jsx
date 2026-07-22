import "./EnvironmentalInsights.css";

function EnvironmentalInsights({insights}) {

    // Dummy data
    // Later replace using your friend's ML model

    const insight = insights || {
        primarySource: "Analyzing...",
        confidence: "--",
        peakTime: "--",
        recommendation: "Analyzing..."
    };
    console.log("Environmental Insights:", insights);

    return(

        <div className="insight-card">

            <h2>
                🤖 Environmental Insights
            </h2>
            <p className="ai-subtitle">
AI-powered environmental analysis based on current conditions
</p>

            <div className="insight-grid">

                <div className="insight-box">

                    <h3>
                        Primary Pollution Source
                    </h3>

                    <p>
                         {insight.primarySource}
                    </p>

                </div>



                <div className="insight-box">

                    <h3>
                        Model Confidence
                    </h3>

                    <p>
                        {insight.confidence}
                    </p>

                </div>



                <div className="insight-box">

                    <h3>
                        Peak Pollution Time
                    </h3>

                    <p>
                        {insight.peakTime}
                    </p>

                </div>



                <div className="insight-box">

                    <h3>
                        Recommended Action
                    </h3>

                    <p>
                        {insight.recommendation}
                    </p>

                </div>

            </div>
            <div className="ai-divider"></div>

            <div className="ai-status">

                <h3>
                    🤖 Model Status
                </h3>

                <span className="status-active">
                    ACTIVE
                </span>

            </div>

        </div>

    );

}

export default EnvironmentalInsights;