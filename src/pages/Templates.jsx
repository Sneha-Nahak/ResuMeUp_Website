import { useContext } from "react";
import { Link } from "react-router-dom";
import { UserContext } from "../context/UserContext";
import ResumeDocument from "../resume-templates/ResumeDocument";
import { RESUME_TEMPLATES, SAMPLE_RESUME_DATA } from "../resume-templates/registry";
import "../styles/templates.css";

const Templates = () => {
  const { user } = useContext(UserContext);

  return (
    <div className="page-container templates-container resume-template-gallery-page">
      <header>
        <h1>Resume Templates</h1>
        <p>Choose a clear, professional layout, then personalize it in the resume builder.</p>
      </header>
      <div className="resume-template-gallery">
        {RESUME_TEMPLATES.map((template) => (
          <article className="resume-template-gallery-card" key={template.id}>
            <div className="resume-template-thumb" aria-hidden="true">
              <div className="resume-template-paper">
                <div className="resume-preview">
                  <ResumeDocument templateId={template.id} resumeData={SAMPLE_RESUME_DATA} />
                </div>
              </div>
            </div>
            <div className="resume-template-gallery-card__body">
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
  );
};

export default Templates;