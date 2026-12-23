import { FiDownload, FiEdit3, FiLayers } from "react-icons/fi";
import RibbonCard from "./RibbonCard";
import styles from "../styles/aboutSection.module.css";
import { cx } from "../utils/classNames";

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
  <section className={cx(styles, "about-section")} aria-label="About ResuMeUp">
    <div className={cx(styles, "about-section__details")}>
      <div className={cx(styles, "about-section__list")}>
        {aboutItems.map((card) => (
          <RibbonCard card={card} key={card.number} />
        ))}
      </div>
    </div>
  </section>
);

export default AboutSection;
