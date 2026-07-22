import "./Statistics.css";

function Statistics() {

    const stats = [

        {
            icon: "🌍",
            value: "2",
            title: "Cities Monitored"
        },

        {
            icon: "📡",
            value: "10",
            title: "Monitoring Stations"
        },

        {
            icon: "📊",
            value: "87K+",
            title: "AQI Records Processed"
        },

        {
            icon: "🤖",
            value: "99.3%",
            title: "Prediction Accuracy"
        }

    ];

    return (

        <section className="statistics-section">

            <h2>

                Statistics

            </h2>

            <p>

                Delivering intelligent environmental monitoring through
                AI-powered analytics and geospatial intelligence.

            </p>

            <div className="statistics-grid">

                {

                    stats.map((item,index)=>(

                        <div
                            className="stat-card"
                            key={index}
                        >

                            <div className="stat-icon">

                                {item.icon}

                            </div>

                            <h1>

                                {item.value}

                            </h1>

                            <h3>

                                {item.title}

                            </h3>

                        </div>

                    ))

                }

            </div>

        </section>

    );

}

export default Statistics;