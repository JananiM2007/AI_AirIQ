import "./Footer.css";

function Footer() {

    return (

        <footer className="footer">

            <div className="footer-container">

                <div className="footer-about">

                    <h2>🌍 AirIQ</h2>

                    <p>
                        AI-powered Urban Environmental Intelligence Platform
                        helping citizens and governments monitor, analyze,
                        and improve urban air quality.
                    </p>

                </div>

                <div className="footer-links">

                    <h3>Quick Links</h3>

                    <ul>

                        <li>Home</li>

                        <li>Features</li>

                        <li>About</li>

                        <li>Contact</li>

                    </ul>

                </div>

                <div className="footer-tech">

                    <h3>Technology</h3>

                    <ul>

                        <li>React.js</li>

                        <li>Python</li>

                        <li>Machine Learning</li>

                        <li>Leaflet Maps</li>

                    </ul>

                </div>

                <div className="footer-contact">

                    <h3>Contact</h3>

                    <p>📧 support@airiq.ai</p>

                    <p>📍 Chennai, India</p>

                    <p>☎ +91 XXXXX XXXXX</p>

                </div>

            </div>

            <hr />

            <div className="footer-bottom">

                © 2026 AirIQ | Built for Smart Cities Hackathon

            </div>

        </footer>

    );

}

export default Footer;