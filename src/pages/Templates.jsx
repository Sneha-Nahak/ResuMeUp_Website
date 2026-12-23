import { useContext } from "react";
import { Link } from "react-router-dom";
import { UserContext } from "../context/UserContext";
import TemplateThumbnail, { TemplateThumbnailStyles } from "../components/TemplateThumbnail";
import { RESUME_TEMPLATES, SAMPLE_RESUME_DATA } from "../resume-templates/registry";
import styles from "../styles/templates.module.css";
import { cx } from "../utils/classNames";

const Templates = () => {
  const { user } = useContext(UserContext);

  return (
    <>
      <TemplateThumbnailStyles />
      <div className={cx(styles, "page-container templates-container resume-template-gallery-page")}>
        <header>
          <h1>Resume Templates</h1>
          <p>Choose a clear, professional layout, then personalize it in the resume builder.</p>
        </header>
        <div className={cx(styles, "resume-template-gallery")}>
          {RESUME_TEMPLATES.map((template) => (
            <article className={cx(styles, "resume-template-gallery-card")} key={template.id}>
              <TemplateThumbnail
                templateId={template.id}
                resumeData={SAMPLE_RESUME_DATA}
              />
              <div className={cx(styles, "resume-template-gallery-card__body")}>
                <h2>{template.name}</h2>
                <p>{template.description}</p>
                <Link to={user ? "/dashboard/builder?template=" + template.id : "/login?template=" + template.id}>
                  Use this template
                </Link>
              </div>
            </article>
          ))}
        </div>
      </div>
    </>
  );
};

export default Templates;