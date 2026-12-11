import { Link } from "react-router-dom";
import { useContext, useRef } from "react";
import { UserContext } from "../context/UserContext";
import AboutSection from "../components/AboutSection";
import OurServices from "../components/OurServices";
import BackgroundHome from "../components/BackgroundHome";
import ImageParticles from "../components/ImageParticles";
import resumeImage from "../assets/resume-image.png";
import "../styles/home.css";

const heroWords = [
  { text: "Build", accent: true },
  { text: "Your" },
  { text: "Professional" },
  { text: "Resume", accent: true },
  { text: "Effortlessly" }
];

const Home = ({ onReady }) => {
  const { user } = useContext(UserContext);

  const activeHeroLetterRef = useRef(null);
  const lastHeroPointerXRef = useRef(null);

  const handleHeadingPointerMove = (event) => {
    if (event.pointerType !== "mouse" && event.pointerType !== "pen") return;

    const previousPointerX = lastHeroPointerXRef.current;
    const movementDirection =
      previousPointerX === null ? 0 : Math.sign(event.clientX - previousPointerX);
    lastHeroPointerXRef.current = event.clientX;

    const heading = event.currentTarget;
    const hoveredLetter = event.target.closest(".hero-letter");
    const activeLetter = activeHeroLetterRef.current;

    if (!hoveredLetter || !heading.contains(hoveredLetter)) {
      if (activeLetter) activeLetter.style.setProperty("--letter-fall-angle", "0deg");
      activeHeroLetterRef.current = null;
      return;
    }

    if (activeLetter && activeLetter !== hoveredLetter) {
      activeLetter.style.setProperty("--letter-fall-angle", "0deg");
    }

    const bounds = hoveredLetter.getBoundingClientRect();
    const cursorSide = event.clientX < bounds.left + bounds.width / 2 ? -1 : 1;
    const direction = movementDirection || cursorSide;

    hoveredLetter.style.setProperty("--letter-fall-angle", direction * 12 + "deg");
    activeHeroLetterRef.current = hoveredLetter;
  };

  const handleHeadingPointerLeave = (event) => {
    event.currentTarget.querySelectorAll(".hero-letter").forEach((letter) => {
      letter.style.setProperty("--letter-fall-angle", "0deg");
    });
    activeHeroLetterRef.current = null;
    lastHeroPointerXRef.current = null;
  };

  return (
    <main className="home-container">
      <div className="home-background" aria-hidden="true">
        <BackgroundHome />
      </div>

      <section className="home-content">
        <div className="h-section-1">
          <div className="text-block">
            <h1
              aria-label="Build Your Professional Resume Effortlessly"
              onPointerMove={handleHeadingPointerMove}
              onPointerLeave={handleHeadingPointerLeave}
            >
              {heroWords.map((word) => (
                <span
                  className={"hero-word" + (word.accent ? " hero-word-accent" : "")}
                  aria-hidden="true"
                  key={word.text}
                >
                  {Array.from(word.text).map((letter, index) => (
                    <span className="hero-letter" key={word.text + "-" + index}>
                      {letter}
                    </span>
                  ))}
                </span>
              ))}
            </h1>

            <p>
              Create a polished, professional resume in minutes. Save, edit, and
              download your resume with ease and no design skills required.
            </p>

            <Link to={user ? "/dashboard" : "/login"} className="get-started">Get Started</Link>
          </div>
          <div className="animation-block">
            <ImageParticles imageUrl={resumeImage} width={870} height={1120} onReady={onReady} />
          </div>
        </div>
        <div className="h-section-2">
          <AboutSection />
        </div>
        <div className="h-section-3"><OurServices /></div>
      </section>
    </main>
  );
};

export default Home;
