import AccentColorPicker from "./AccentColorPicker";
import ResumePreviewPanel from "./ResumePreviewPanel";
import TemplateCard, { TemplateCardStyles } from "./TemplateCard";
import { TemplateThumbnailStyles } from "./TemplateThumbnail";
import {
  DEFAULT_RESUME_ACCENT_COLOR,
  RESUME_TEMPLATES,
} from "../resume-templates/registry";

export const TemplateChooserStyles = () => (
  <style>{`
    .resume-template-step {
      padding: 0.4rem 0 1.5rem;
    }

    .resume-template-step-heading {
      margin-bottom: 0;
    }

    .resume-template-step-heading h3 {
      margin: 0 0 clamp(0.9rem, 0.75rem + 0.8vw, 1.5rem);
      font-size: clamp(1.15rem, 1rem + 0.8vw, 1.6rem);
      padding-left: 0;
    }

    .resume-template-step-heading h3::before {
      content: none !important;
    }

    .resume-template-layout {
      display: grid;
      grid-template-columns: minmax(0, 1fr) minmax(18rem, 1.05fr);
      align-items: start;
      gap: 1.25rem;
    }

    .resume-template-options {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 0.85rem;
    }

    @media (max-width: 980px) {
      .resume-template-layout {
        grid-template-columns: 1fr;
      }
    }

    @media (max-width: 550px) {
      .resume-template-options {
        gap: 0.55rem;
      }
    }
  `}</style>
);

const TemplateChooser = ({
  resumeData,
  selectedTemplateId,
  accentColor,
  onSelect,
  onAccentColorChange,
}) => {
  const previewId = selectedTemplateId || RESUME_TEMPLATES[0].id;
  const selected = RESUME_TEMPLATES.find((template) => template.id === previewId);
  const previewColor = accentColor || DEFAULT_RESUME_ACCENT_COLOR;

  return (
    <>
      <TemplateChooserStyles />
      <TemplateCardStyles />
      <TemplateThumbnailStyles />
      <section className="resume-template-step" aria-labelledby="resume-template-title">
        <header className="resume-template-step-heading">
          <h3 id="resume-template-title">Choose a template</h3>
        </header>
        {selected?.useAccentColor && (
          <AccentColorPicker value={previewColor} onChange={onAccentColorChange} />
        )}
        <div className="resume-template-layout">
          <div className="resume-template-picker">
            <div className="resume-template-options" role="group" aria-label="Resume templates">
              {RESUME_TEMPLATES.map((template) => (
                <TemplateCard
                  key={template.id}
                  template={template}
                  selected={selectedTemplateId === template.id}
                  accentColor={previewColor}
                  onSelect={onSelect}
                />
              ))}
            </div>
          </div>
          <ResumePreviewPanel
            mode="live"
            templateId={previewId}
            templateName={selected?.name}
            statusLabel={selectedTemplateId ? "Your details" : "Preview"}
            resumeData={resumeData}
            accentColor={previewColor}
          />
        </div>
      </section>
    </>
  );
};

export default TemplateChooser;