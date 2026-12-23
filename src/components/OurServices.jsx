import { useState } from "react";
import {
  FiArrowLeft,
  FiArrowRight,
  FiBriefcase,
  FiCheck,
  FiDownload,
  FiEdit3,
  FiGrid,
  FiUser
} from "react-icons/fi";
import styles from "../styles/ourServices.module.css";
import { cx } from "../utils/classNames";

const serviceSteps = [
  {
    number: "01", icon: FiGrid, label: "Start with a strong foundation",
    title: "Choose a template",
    description: "Pick a clear, professional layout that fits your goals and gives your experience room to stand out.",
    points: ["Compare clean resume styles", "Start with a recruiter-friendly structure"],
    previewName: "Your layout", previewRole: "A format that fits your next step",
    previewRows: [["Modern", "Clear, balanced sections"], ["Classic", "A familiar professional look"], ["Minimal", "Focused and easy to scan"]],
    progressLabel: "TEMPLATE SELECTED", progress: 20, accent: "#07833B"
  },
  {
    number: "02", icon: FiUser, label: "Make it yours",
    title: "Add your details",
    description: "Bring your contact information, profile, skills, and education together in one simple place.",
    points: ["Add the essentials at your pace", "Keep every detail organized"],
    previewName: "Alex Morgan", previewRole: "Product Designer",
    previewRows: [["Profile", "A concise professional summary"], ["Skills", "Your strengths and tools"], ["Education", "Relevant study and training"]],
    progressLabel: "PROFILE IN PROGRESS", progress: 40, accent: "#07833B"
  },
  {
    number: "03", icon: FiBriefcase, label: "Show the value of your work",
    title: "Shape your experience",
    description: "Turn roles and responsibilities into focused entries that make your contribution easy to understand.",
    points: ["Highlight relevant experience", "Bring achievements into focus"],
    previewName: "Experience", previewRole: "Product Designer · 2022–Present",
    previewRows: [["Led", "A cross-functional product launch"], ["Improved", "A key customer workflow"], ["Delivered", "Measurable team outcomes"]],
    progressLabel: "EXPERIENCE ADDED", progress: 60, accent: "#07833B"
  },
  {
    number: "04", icon: FiEdit3, label: "Polish the final draft",
    title: "Refine your resume",
    description: "Review your wording and details, then make thoughtful edits until the resume feels ready to represent you.",
    points: ["Review content section by section", "Update your resume whenever you need"],
    previewName: "Final review", previewRole: "A few details to check",
    previewRows: [["Clarity", "Keep each point direct"], ["Consistency", "Check dates and formatting"], ["Relevance", "Prioritize what matters"]],
    progressLabel: "REVIEW COMPLETE", progress: 80, accent: "#07833B"
  },
  {
    number: "05", icon: FiDownload, label: "Take your next step",
    title: "Download and apply",
    description: "Export a polished resume when an opportunity arrives and keep a copy ready for what comes next.",
    points: ["Download your finished resume", "Return to update it as you grow"],
    previewName: "Resume ready", previewRole: "A polished copy to share",
    previewRows: [["Format", "Ready to download"], ["Content", "Reviewed and organized"], ["Next step", "Make your application"]],
    progressLabel: "READY TO SHARE", progress: 100, accent: "#07833B"
  }
];

const OurServices = () => {
  const [activeIndex, setActiveIndex] = useState(0);
  const totalSteps = serviceSteps.length;
  const showStep = (index) => setActiveIndex((index + totalSteps) % totalSteps);

  return (
    <section className={cx(styles, "our-services")} aria-labelledby="our-services-title">
      <div className={cx(styles, "our-services__header")}>
        <div className={cx(styles, "our-services__heading")}>
          <p className={cx(styles, "our-services__eyebrow")}><span aria-hidden="true" />Our process</p>
          <h2 id="our-services-title">
            Every step brings your next opportunity <span>into focus.</span>
          </h2>
        </div>
        <p className={cx(styles, "our-services__header-description")}>
          From choosing a layout to downloading your finished resume, ResuMeUp
          keeps the process clear and manageable.
        </p>
      </div>

      <div className={cx(styles, "our-services__carousel")} role="region"
        aria-roledescription="carousel" aria-label="Resume building steps">
        <div className={cx(styles, "our-services__stage")}>
          {serviceSteps.map((step, index) => {
            const isActive = index === activeIndex;
            const isPrevious = index === (activeIndex - 1 + totalSteps) % totalSteps;
            const isNext = index === (activeIndex + 1) % totalSteps;
            const position = isActive ? "active" : isPrevious ? "previous" : isNext ? "next" : "hidden";
            const StepIcon = step.icon;

            return (
              <article
                className={cx(styles, "our-services__card our-services__card--" + position)}
                key={step.number}
                style={{ "--step-accent": step.accent }}
                aria-hidden={!isActive}
                inert={!isActive}
              >
                <div className={cx(styles, "our-services__card-copy")}>
                  <p className={cx(styles, "our-services__step-label")}>
                    <span>{step.number}</span><span>{step.label}</span>
                  </p>
                  <h3>{step.title}</h3>
                  <p className={cx(styles, "our-services__card-description")}>{step.description}</p>
                  <ul className={cx(styles, "our-services__points")}>
                    {step.points.map((point) => (
                      <li key={point}>
                        <FiCheck aria-hidden="true" focusable="false" /><span>{point}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className={cx(styles, "our-services__visual")} aria-hidden="true">
                  <div className={cx(styles, "our-services__visual-topbar")}>
                    <span className={cx(styles, "our-services__visual-icon")}><StepIcon /></span>
                    <div>
                      <span>RESUME WORKSPACE</span>
                      <strong>{step.progressLabel}</strong>
                    </div>
                    <span className={cx(styles, "our-services__visual-status")}>LIVE</span>
                  </div>

                  <div className={cx(styles, "our-services__resume-sheet")}>
                    <div className={cx(styles, "our-services__profile")}>
                      <span className={cx(styles, "our-services__avatar")}><StepIcon /></span>
                      <span>
                        <strong>{step.previewName}</strong>
                        <small>{step.previewRole}</small>
                      </span>
                    </div>
                    <div className={cx(styles, "our-services__preview-rows")}>
                      {step.previewRows.map(([heading, detail], rowIndex) => (
                        <div className={cx(styles, "our-services__preview-row")} key={heading}>
                          <span className={cx(styles, "our-services__preview-number")}>0{rowIndex + 1}</span>
                          <span><strong>{heading}</strong><small>{detail}</small></span>
                          <FiCheck />
                        </div>
                      ))}
                    </div>
                    <div className={cx(styles, "our-services__progress")}>
                      <span>{step.progressLabel}</span>
                      <div><span style={{ width: step.progress + "%" }} /></div>
                      <strong>{step.progress}%</strong>
                    </div>
                  </div>
                  <p className={cx(styles, "our-services__visual-caption")}>A little progress, one clear step at a time.</p>
                </div>
              </article>
            );
          })}
        </div>

        <div className={cx(styles, "our-services__controls")}>
          <button type="button" className={cx(styles, "our-services__nav-button")}
            aria-label="Show previous resume step" onClick={() => showStep(activeIndex - 1)}>
            <FiArrowLeft aria-hidden="true" focusable="false" /><span>Previous</span>
          </button>

          <div className={cx(styles, "our-services__pagination")} role="group" aria-label="Choose a resume step">
            {serviceSteps.map((step, index) => (
              <button
                type="button"
                className={cx(styles, "our-services__dot-button" + (index === activeIndex ? " is-active" : ""))}
                aria-label={"Go to step " + step.number + ": " + step.title}
                aria-current={index === activeIndex ? "step" : undefined}
                key={step.number}
                onClick={() => showStep(index)}
              >
                <span>{step.number}</span>
              </button>
            ))}
          </div>

          <button type="button" className={cx(styles, "our-services__nav-button")}
            aria-label="Show next resume step" onClick={() => showStep(activeIndex + 1)}>
            <span>Next</span><FiArrowRight aria-hidden="true" focusable="false" />
          </button>
        </div>

        <p className={cx(styles, "our-services__announcement")} aria-live="polite">
          Step {activeIndex + 1} of {totalSteps}: {serviceSteps[activeIndex].title}
        </p>
      </div>
    </section>
  );
};

export default OurServices;
