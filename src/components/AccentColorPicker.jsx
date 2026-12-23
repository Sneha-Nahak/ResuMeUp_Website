import {
  DEFAULT_RESUME_ACCENT_COLOR,
  isResumeAccentColor,
  RESUME_ACCENT_COLORS,
} from "../resume-templates/registry";

const AccentColorPickerStyles = () => (
  <style>{`
    .resume-accent-picker {
      margin: 0 0 1.25rem;
      padding: 0.8rem 0.9rem;
      background: var(--bg-surface);
      border: 1px solid var(--border-subtle);
      border-radius: 0.75rem;
    }

    .resume-accent-picker h4 {
      margin: 0 0 0.65rem;
      font-size: 0.9rem;
    }

    .resume-accent-options {
      display: flex;
      flex-wrap: wrap;
      gap: 0.6rem;
    }

    .resume-builder-container .resume-accent-swatch {
      width: 2rem;
      min-width: 2rem;
      height: 2rem;
      min-height: 2rem;
      margin: 0;
      padding: 0;
      background: var(--swatch-color);
      background-color: var(--swatch-color) !important;
      border: 2px solid white;
      border-radius: 50%;
      box-shadow: 0 0 0 1px var(--border-subtle);
    }

    .resume-builder-container .resume-accent-swatch:hover {
      background-color: var(--swatch-color) !important;
      transform: scale(1.08);
    }

    .resume-builder-container .resume-accent-swatch[aria-pressed="true"] {
      box-shadow: 0 0 0 3px var(--swatch-color);
    }

    .resume-builder-container .resume-accent-swatch:focus-visible {
      outline: 3px solid color-mix(in srgb, var(--swatch-color) 40%, transparent);
      outline-offset: 3px;
    }

    .resume-builder-container .resume-accent-custom-control {
      position: relative;
      display: inline-grid;
      flex: 0 0 2rem;
      place-items: center;
      width: 2rem;
      min-width: 2rem;
      height: 2rem;
      min-height: 2rem;
      margin: 0;
      padding: 0;
      overflow: hidden;
      color: white;
      background: conic-gradient(#ef476f, #ffd166, #06d6a0, #118ab2, #4361ee, #9b5de5, #ef476f);
      border: 2px solid white;
      border-radius: 50%;
      box-shadow: 0 0 0 1px var(--border-subtle);
      cursor: pointer;
    }

    .resume-builder-container .resume-accent-custom-control:hover {
      transform: scale(1.08);
    }

    .resume-builder-container .resume-accent-custom-control.is-custom-selected {
      background: var(--custom-accent-color);
      box-shadow: 0 0 0 3px var(--custom-accent-color);
    }

    .resume-builder-container .resume-accent-custom-input {
      position: absolute;
      inset: 0;
      width: 100% !important;
      min-width: 0;
      height: 100% !important;
      min-height: 0;
      margin: 0;
      padding: 0;
      border: 0;
      opacity: 0;
      cursor: pointer;
    }

    .resume-builder-container .resume-accent-custom-control > span {
      display: grid;
      width: 1.05rem;
      height: 1.05rem;
      place-items: center;
      color: white;
      background: rgb(0 0 0 / 45%);
      border-radius: 50%;
      font-size: 1rem;
      font-weight: 700;
      line-height: 1;
      pointer-events: none;
    }

    .resume-builder-container .resume-accent-custom-control:focus-within {
      outline: 3px solid color-mix(in srgb, var(--color-accent) 40%, transparent);
      outline-offset: 3px;
    }
  `}</style>
);

const AccentColorPicker = ({ value, onChange }) => {
  const currentColor = isResumeAccentColor(value) ? value.toLowerCase() : DEFAULT_RESUME_ACCENT_COLOR;
  const isCustomColor = !RESUME_ACCENT_COLORS.some((option) => option.value.toLowerCase() === currentColor);

  return (
    <>
      <AccentColorPickerStyles />
      <section className="resume-accent-picker" aria-label="Accent color">
        <h4>Accent color</h4>
        <div className="resume-accent-options" role="group" aria-label="Resume accent colors">
          {RESUME_ACCENT_COLORS.map((option) => (
            <button
              className="resume-accent-swatch"
              type="button"
              key={option.value}
              style={{ "--swatch-color": option.value }}
              aria-label={option.name + " accent color"}
              aria-pressed={currentColor === option.value.toLowerCase()}
              title={option.name}
              onClick={() => onChange(option.value)}
            />
          ))}
          <label
            className={"resume-accent-custom-control" + (isCustomColor ? " is-custom-selected" : "")}
            style={{ "--custom-accent-color": currentColor }}
            title="Choose a custom accent color"
          >
            <input
              className="resume-accent-custom-input"
              type="color"
              value={currentColor}
              aria-label="Choose a custom accent color"
              onChange={(event) => onChange(event.currentTarget.value.toLowerCase())}
            />
            <span aria-hidden="true">+</span>
          </label>
        </div>
      </section>
    </>
  );
};

export default AccentColorPicker;