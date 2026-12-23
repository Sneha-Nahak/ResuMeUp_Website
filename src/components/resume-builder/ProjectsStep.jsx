import { useState } from "react";
import { getProjectWebLinkError } from "../../resume-builder/validation";
import TextField from "../TextField";

const ProjectsStep = ({ projects, stepHasErrors, onUpdateField, onRemove, onAdd, active }) => {
  const [touchedLinks, setTouchedLinks] = useState({});

  const removeProject = (index) => {
    onRemove(index);
    setTouchedLinks({});
  };

  return (
    <section hidden={!active}>
      <h3>Projects</h3>
      {projects.map((project, index) => {
        const liveLinkKey = `${index}-liveLink`;
        const otherLinkKey = `${index}-otherLink`;
        const showLiveLinkError = Boolean(touchedLinks[liveLinkKey] || (active && stepHasErrors));
        const showOtherLinkError = Boolean(touchedLinks[otherLinkKey] || (active && stepHasErrors));

        return (
          <div key={index} className="input-group project-input-group">
            <TextField
              variant="builder"
              placeholder="Project Title"
              value={project.title}
              onChange={(event) => onUpdateField(index, "title", event.target.value)}
              onBlur={(event) => onUpdateField(index, "title", event.target.value.trim())}
            />
            <TextField
              variant="builder"
              multiline
              placeholder="Description"
              value={project.description}
              onChange={(event) => onUpdateField(index, "description", event.target.value)}
              onBlur={(event) => onUpdateField(index, "description", event.target.value.trim())}
            />
            <TextField
              variant="builder"
              placeholder="GitHub Link"
              value={project.githubLink}
              onChange={(event) => onUpdateField(index, "githubLink", event.target.value)}
              onBlur={(event) => onUpdateField(index, "githubLink", event.target.value.trim())}
            />
            <div className="resume-field">
              <TextField
                variant="builder"
                type="url"
                placeholder="Live Link"
                value={project.liveLink}
                validate={getProjectWebLinkError}
                validationMode="manual"
                showValidation={showLiveLinkError}
                errorId={`project-live-link-error-${index}`}
                errorClassName="resume-field-error"
                onChange={(event) => onUpdateField(index, "liveLink", event.target.value)}
                onBlur={(event) => {
                  onUpdateField(index, "liveLink", event.target.value.trim());
                  setTouchedLinks((touched) => ({ ...touched, [liveLinkKey]: true }));
                }}
              />
            </div>
            <div className="resume-field">
              <TextField
                variant="builder"
                type="url"
                placeholder="Other/Social Link (optional)"
                value={project.otherLink}
                validate={getProjectWebLinkError}
                validationMode="manual"
                showValidation={showOtherLinkError}
                errorId={`project-other-link-error-${index}`}
                errorClassName="resume-field-error"
                onChange={(event) => onUpdateField(index, "otherLink", event.target.value)}
                onBlur={(event) => {
                  onUpdateField(index, "otherLink", event.target.value.trim());
                  setTouchedLinks((touched) => ({ ...touched, [otherLinkKey]: true }));
                }}
              />
            </div>
            <button className="delete-btn" type="button" onClick={() => removeProject(index)}>Delete</button>
          </div>
        );
      })}
      <button className="add-btn" type="button" onClick={onAdd} aria-label="Add project" title="Add project">+</button>
    </section>
  );
};

export default ProjectsStep;
