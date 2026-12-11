import { FiDownload, FiEdit3, FiLayers } from "react-icons/fi";
import RibbonCard from "./RibbonCard";
import "../styles/aboutSection.css";

const aboutItems = [
  {
    color: "#191919",
    icon: <FiLayers aria-hidden="true" focusable="false" />,
    number: "01",
    title: "Structure",
    bodyText: "Present your experience in a structured layout that feels easy to follow."
  },
  {
    color: "var(--color-accent)",
    icon: <FiEdit3 aria-hidden="true" focusable="false" />,
    number: "02",
    title: "Refine",
    bodyText: "Save your progress and update details as your goals evolve."
  },
  {
    color: "#6320EE",
    icon: <FiDownload aria-hidden="true" focusable="false" />,
    number: "03",
    title: "Export",
    bodyText: "Download a polished resume when your next opportunity arrives."
  }
];

const AboutSection = () => (
  <section className="about-section" aria-labelledby="about-section-title">
    <div className="about-section__intro">
      <p className="about-section__eyebrow">
        <span className="about-section__eyebrow-mark" aria-hidden="true" />
        About ResuMeUp
      </p>

      <h2 className="about-section__title" id="about-section-title">
        Make your experience <span>easier to see.</span>
      </h2>

      <p className="about-section__description">
        ResuMeUp helps you turn your experience into a clear, polished resume.
        Organize your strengths, refine the details, and prepare for your next
        opportunity with confidence.
      </p>
    </div>

    <div className="about-section__details">
      <div className="about-section__list">
        {aboutItems.map((card) => (
          <RibbonCard card={card} key={card.number} />
        ))}
      </div>
    </div>
  </section>
);

export default AboutSection;