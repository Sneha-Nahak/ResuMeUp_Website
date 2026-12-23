import { DEFAULT_RESUME_ACCENT_COLOR, SAMPLE_RESUME_DATA } from "../resume-templates/registry";
import TemplateThumbnail from "./TemplateThumbnail";

export const TemplateCardStyles = () => (
  <style>{`
    .resume-builder-container .resume-template-card {
      display: block;
      width: 100%;
      height: auto;
      min-height: 0;
      padding: 0.6rem;
      overflow: hidden;
      color: var(--text-primary);
      text-align: left;
      white-space: normal;
      background: var(--bg-surface) !important;
      border: 2px solid var(--border-subtle);
      border-radius: 0.8rem;
      box-shadow: none;
    }

    .resume-builder-container .resume-template-card:focus-visible {
      outline: 3px solid color-mix(in srgb, var(--color-accent) 40%, transparent);
      outline-offset: 2px;
    }

    .resume-builder-container .resume-template-card:hover {
      transform: translateY(-2px);
      border-color: var(--color-accent);
      background: var(--bg-surface) !important;
    }

    .resume-builder-container .resume-template-card.is-selected {
      border-color: var(--color-accent);
      box-shadow: 0 0 0 3px color-mix(in srgb, var(--color-accent) 14%, transparent);
    }

    .resume-template-card-copy {
      display: grid;
      gap: 0.35rem;
      padding: 0.75rem 0.25rem 0.2rem;
    }

    .resume-template-card-copy > span:not(.resume-template-action) {
      min-height: 2.5em;
      color: var(--text-secondary);
      font-size: 0.8rem;
      line-height: 1.35;
    }

    .resume-template-action {
      color: var(--color-accent);
      font-size: 0.82rem;
      font-weight: 700;
    }

    @media (max-width: 550px) {
      .resume-builder-container .resume-template-card {
        padding: 0.4rem;
      }
    }
  `}</style>
);

const TemplateCard = ({ template, selected, accentColor, onSelect }) => (
  <button
    type="button"
    className={"resume-template-card" + (selected ? " is-selected" : "")}
    aria-pressed={selected}
    onClick={() => onSelect(template.id)}
  >
    <TemplateThumbnail as="span"
      templateId={template.id}
      resumeData={SAMPLE_RESUME_DATA}
      accentColor={template.useAccentColor ? accentColor : DEFAULT_RESUME_ACCENT_COLOR}
    />
    <span className="resume-template-card-copy">
      <strong>{template.name}</strong>
      <span>{template.description}</span>
      <span className="resume-template-action">
        {selected ? "Selected" : "Choose template"}
      </span>
    </span>
  </button>
);

export default TemplateCard;