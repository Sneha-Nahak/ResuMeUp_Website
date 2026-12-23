import "../styles/resume-preview.css";
import styles from "./ResumeDocument.module.css";
import { cx } from "../utils/classNames";
import { DEFAULT_RESUME_ACCENT_COLOR, isResumeAccentColor } from "./registry";

const hasText = (value) => String(value ?? "").trim().length > 0;

const Section = ({ title, className = "", children }) => (
  <section className={cx(styles, "resume-doc-section " + className)}>
    <h2>{title}</h2>
    {children}
  </section>
);

const ResumeDocument = ({ templateId = "modern", resumeData = {}, accentColor }) => {
  const info = resumeData.personalInfo || {};
  const resolvedAccentColor = isResumeAccentColor(accentColor) ? accentColor : DEFAULT_RESUME_ACCENT_COLOR;
  const education = (resumeData.education || []).filter((entry) =>
    [entry.school, entry.degree, entry.startYear, entry.endYear].some(hasText)
  );
  const experience = (resumeData.experience || []).filter((entry) =>
    [entry.company, entry.position, entry.duration, entry.description].some(hasText)
  );
  const projects = (resumeData.projects || []).filter((entry) =>
    [entry.title, entry.description, entry.githubLink, entry.liveLink, entry.otherLink].some(hasText)
  );
  const skills = (resumeData.skills || []).filter(hasText);

  return (
    <article className={cx(styles, "resume-document resume-document--" + templateId)} style={{ "--resume-accent-color": resolvedAccentColor }}>
      <header className={cx(styles, "resume-doc-header")}>
        <h1>{info.name || "Your Name"}</h1>
        <div className={cx(styles, "resume-doc-contact")}>
          {info.phone && <span>{info.phone}</span>}
          {info.email && <a href={"mailto:" + info.email}>{info.email}</a>}
          {info.address && <span>{info.address}</span>}
          {info.linkedinLink && <a href={info.linkedinLink}>{info.linkedinLink}</a>}
          {info.githubLink && <a href={info.githubLink}>{info.githubLink}</a>}
        </div>
      </header>
      <div className={cx(styles, "resume-doc-content")}>
        <aside className={cx(styles, "resume-doc-sidebar")}>
          {info.summary && (
            <Section title="Profile" className={cx(styles, "resume-doc-summary")}><p>{info.summary}</p></Section>
          )}
          {skills.length > 0 && (
            <Section title="Skills" className={cx(styles, "resume-doc-skills")}>
              <ul>{skills.map((skill, index) => <li key={index}>{skill}</li>)}</ul>
            </Section>
          )}

        </aside>
        <main className={cx(styles, "resume-doc-main")}>
          {education.length > 0 && (
            <Section title="Education" className={cx(styles, "resume-doc-education")}>
              {education.map((entry, index) => (
                <article className={cx(styles, "resume-doc-entry")} key={index}>
                  <div className={cx(styles, "resume-doc-entry-heading")}>
                    <strong>{entry.degree || "Degree"}</strong>
                    <span>{entry.startYear}{entry.endYear ? " – " + entry.endYear : ""}</span>
                  </div>
                  {entry.school && <p>{entry.school}</p>}
                </article>
              ))}
            </Section>
          )}
          {experience.length > 0 && (
            <Section title="Experience" className={cx(styles, "resume-doc-experience")}>
              {experience.map((entry, index) => (
                <article className={cx(styles, "resume-doc-entry")} key={index}>
                  <div className={cx(styles, "resume-doc-entry-heading")}>
                    <strong>{entry.position || entry.company || "Position"}</strong><span>{entry.duration}</span>
                  </div>
                  {entry.company && <p className={cx(styles, "resume-doc-entry-subtitle")}>{entry.company}</p>}
                  {entry.description && <p>{entry.description}</p>}
                </article>
              ))}
            </Section>
          )}
          {projects.length > 0 && (
            <Section title="Projects" className={cx(styles, "resume-doc-projects")}>
              {projects.map((entry, index) => (
                <article className={cx(styles, "resume-doc-entry")} key={index}>
                  <div className={cx(styles, "resume-doc-entry-heading")}><strong>{entry.title || "Project"}</strong></div>
                  {entry.description && <p>{entry.description}</p>}
                  <div className={cx(styles, "resume-doc-project-links")}>
                    {entry.githubLink && <a href={entry.githubLink}>GitHub</a>}
                    {entry.liveLink && <a href={entry.liveLink}>Live project</a>}
                    {entry.otherLink && <a href={entry.otherLink}>More details</a>}
                  </div>
                </article>
              ))}
            </Section>
          )}
        </main>
      </div>
    </article>
  );
};

export default ResumeDocument;
