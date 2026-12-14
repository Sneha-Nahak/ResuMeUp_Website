import { Link } from "react-router-dom";
import { useContext, useEffect } from "react";
import { UserContext } from "../context/UserContext";
import BackgroundHome from "../components/BackgroundHome";
import OurServices from "../components/OurServices";
import AboutSection from "../components/AboutSection";
import "../styles/home.css";

const Home = ({ onReady }) => {
  const { user } = useContext(UserContext);

  useEffect(() => {
    onReady?.();
  }, [onReady]);

  const builderPath = user ? "/dashboard" : "/login";

  return (
    <main className="home-page">
      <div className="home-page__background" aria-hidden="true">
        <BackgroundHome />
      </div>

      <section className="home-hero" aria-labelledby="home-hero-title">
        <div className="home-shell home-hero__layout">
          <div className="home-hero__copy">
            <p className="home-eyebrow">
              <span className="home-eyebrow__mark" aria-hidden="true" />
              Resume building, made simple
            </p>

            <h1 id="home-hero-title">
              Build a resume
              <br className="home-hero__desktop-break" />{" "}
              <span>
                that feels like
                <br className="home-hero__desktop-break" /> you.
              </span>
            </h1>

            <p className="home-hero__description">
              Bring your experience together in a clear, polished resume. Save
              your work, refine the details, and download it when you are ready.
            </p>

            <div className="home-hero__actions">
              <Link
                className="home-button home-button--primary"
                to={builderPath}
              >
                Get Started
              </Link>
            </div>
          </div>

          <div className="home-hero__visual" aria-hidden="true">
            <div className="home-preview">
              <div className="home-preview__toolbar">
                <span className="home-preview__window-dots">
                  <i />
                  <i />
                  <i />
                </span>
                <span>RESUME PREVIEW</span>
                <span className="home-preview__page-number">01 / 01</span>
              </div>

              <article className="home-preview__paper">
                <header className="home-preview__profile">
                  <span className="home-preview__avatar">JD</span>
                  <span className="home-preview__identity">
                    <strong>Jordan Davis</strong>
                    <span>Product Designer</span>
                  </span>
                </header>

                <div className="home-preview__content">
                  <aside className="home-preview__sidebar">
                    <h2>PROFILE</h2>
                    <span className="home-preview__line" />
                    <span className="home-preview__line home-preview__line--short" />
                    <span className="home-preview__line home-preview__line--medium" />

                    <h2>SKILLS</h2>
                    <span className="home-preview__skill">Research</span>
                    <span className="home-preview__skill">Prototyping</span>
                    <span className="home-preview__skill">Design systems</span>
                  </aside>

                  <div className="home-preview__experience">
                    <h2>EXPERIENCE</h2>
                    <div className="home-preview__entry">
                      <strong>Senior Product Designer</strong>
                      <span>Northstar Studio | 2021 - Present</span>
                      <i className="home-preview__line" />
                      <i className="home-preview__line home-preview__line--short" />
                    </div>
                    <div className="home-preview__entry">
                      <strong>Product Designer</strong>
                      <span>Fieldwork | 2018 - 2021</span>
                      <i className="home-preview__line home-preview__line--medium" />
                    </div>
                    <h2>EDUCATION</h2>
                    <strong className="home-preview__education">
                      B.A. Communication Design
                    </strong>
                  </div>
                </div>

                <footer className="home-preview__footer">
                  <span>PERSONAL | EXPERIENCE | EDUCATION</span>
                  <span className="home-preview__footer-mark">RESUME</span>
                </footer>
              </article>
            </div>
          </div>
        </div>
      </section>

      {/* Following homepage sections */}
      <div className="h-section-2">
        <AboutSection />
      </div>
      <div className="h-section-3">
        <OurServices />
      </div>
    </main>
  );
};

export default Home;
