import ResumeDocument from "./ResumeDocument";
import { DEFAULT_RESUME_ACCENT_COLOR, RESUME_ACCENT_COLORS, RESUME_TEMPLATES, SAMPLE_RESUME_DATA } from "./registry";

const TemplateChooser = ({ resumeData, selectedTemplateId, accentColor, onSelect, onAccentColorChange }) => {
  const previewId = selectedTemplateId || RESUME_TEMPLATES[0].id;
  const selected = RESUME_TEMPLATES.find((template) => template.id === previewId);
  const previewColor = accentColor || DEFAULT_RESUME_ACCENT_COLOR;
  const isCustomColor = !RESUME_ACCENT_COLORS.some((option) => option.value.toLowerCase() === previewColor.toLowerCase());

  return (
    <section className="resume-template-step" aria-labelledby="resume-template-title">
      <header className="resume-template-step-heading">
        <h3 id="resume-template-title">Choose a template</h3>
      </header>
      {selected?.supportsAccentColor && (
        <section className="resume-accent-picker" aria-labelledby="resume-accent-title">
          <h4 id="resume-accent-title">Accent color</h4>
          <div className="resume-accent-options" role="group" aria-label="Modern template accent colors">
            {RESUME_ACCENT_COLORS.map((option) => (
              <button
                className="resume-accent-swatch"
                type="button"
                key={option.value}
                style={{ "--swatch-color": option.value }}
                aria-label={option.name + " accent color"}
                aria-pressed={previewColor === option.value}
                title={option.name}
                onClick={() => onAccentColorChange(option.value)}
              />
            ))}
            <label
              className={"resume-accent-custom-control" + (isCustomColor ? " is-custom-selected" : "")}
              style={{ "--custom-accent-color": previewColor }}
              title="Choose a custom accent color"
            >
              <input
                className="resume-accent-custom-input"
                type="color"
                value={previewColor}
                aria-label="Choose a custom accent color"
                onChange={(event) => onAccentColorChange(event.currentTarget.value.toLowerCase())}
              />
              <span aria-hidden="true">+</span>
            </label>
          </div>
        </section>
      )}
      <div className="resume-template-layout">
        <div className="resume-template-picker">
          <div className="resume-template-options" role="group" aria-label="Resume templates">
            {RESUME_TEMPLATES.map((template) => (
              <div
                role="button"
                tabIndex={0}
                className={"resume-template-card" + (selectedTemplateId === template.id ? " is-selected" : "")}
                key={template.id}
                aria-pressed={selectedTemplateId === template.id}
                onClick={() => onSelect(template.id)}
                onKeyDown={(event) => {
                  if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    onSelect(template.id);
                  }
                }}
              >
                <span className="resume-template-thumb" aria-hidden="true">
                  <span className="resume-template-paper">
                    <span className="resume-preview">
                      <ResumeDocument
                        templateId={template.id}
                        resumeData={SAMPLE_RESUME_DATA}
                        accentColor={DEFAULT_RESUME_ACCENT_COLOR}
                      />
                    </span>
                  </span>
                </span>
                <span className="resume-template-card-copy">
                  <strong>{template.name}</strong>
                  <span>{template.description}</span>
                  <span className="resume-template-action">
                    {selectedTemplateId === template.id ? "Selected" : "Choose template"}
                  </span>
                </span>
              </div>
            ))}
          </div>

        </div>
        <aside className="resume-template-live-panel" aria-label="Live resume preview">
          <div className="resume-template-live-heading">
            <div><h4>Live preview</h4><p>{selected?.name}</p></div>
            <span>{selectedTemplateId ? "Your details" : "Preview"}</span>
          </div>
          <div className="resume-template-live-window">
            <div className="resume-preview">
              <ResumeDocument templateId={previewId} resumeData={resumeData} accentColor={previewColor} />
            </div>
          </div>
        </aside>
      </div>
    </section>
  );
};

export default TemplateChooser;
