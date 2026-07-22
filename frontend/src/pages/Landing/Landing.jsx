import Navbar from "../../components/Navbar/Navbar";
import Hero from "../../components/Hero/Hero";
import Features from "../../components/Features/Features";
import Footer from "../../components/Footer/Footer";
import Hero1 from "../../components/Hero/Hero1";
import Statistics from "../../components/Statistics/Statistics";
import About from "../../components/About/About";

export default function Landing() {
  return (
    <>
      <Navbar />

      <section id="home">
        <Hero />
      </section>

      <section id="features">
        <Features />
      </section>

      <section id="map">
        <Hero1 />
      </section>

      <section id="statistics">
        <Statistics />
      </section>

      <section id="about">
        <About />
      </section>

      <section id="contact">
        <Footer />
      </section>
    </>
  );
}