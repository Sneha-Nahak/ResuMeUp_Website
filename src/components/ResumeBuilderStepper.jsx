const resumeBuilderStepperStyles = `
.resume-builder-steps {
    --resume-step-marker-size: clamp(2rem, 1.9rem + 0.5vw, 2.5rem);
    --resume-step-count: 7;
    --resume-step-inset: 7.1429%;
    --resume-step-connector-offset: clamp(1rem, 0.95rem + 0.25vw, 1.25rem);
    position: relative;
    display: grid;
    grid-template-columns: repeat(var(--resume-step-count), minmax(0, 1fr));
    margin: 0 0 2rem;
    padding: 0;
    list-style: none;
}

.resume-builder-steps::before {
    position: absolute;
    top: var(--resume-step-connector-offset);
    right: var(--resume-step-inset);
    left: var(--resume-step-inset);
    height: 2px;
    background: #dce7de;
    content: "";
}

.resume-builder-steps li {
    position: relative;
    z-index: 1;
    display: flex;
    min-width: 0;
    flex-direction: column;
    align-items: center;
    gap: 0.5rem;
    color: #78847b;
    text-align: center;
}

.resume-builder-steps li.is-complete:not(:last-child)::after {
    position: absolute;
    z-index: -1;
    top: var(--resume-step-connector-offset);
    left: 50%;
    width: 100%;
    height: 2px;
    background: var(--color-accent);
    content: "";
}

.resume-builder-steps .resume-step-marker {
    display: grid;
    position: relative;
    z-index: 2;
    width: 2rem;
    min-width: 2rem;
    height: 2rem;
    min-height: 2rem;
    margin: 0;
    padding: 0;
    place-items: center;
    color: #6d7c71 !important;
    background: #f1f5f2 !important;
    border: 1px solid #dce7de;
    border-radius: 50%;
    box-shadow: none;
    font-size: 0.78rem;
    line-height: 1;
}

.resume-builder-steps .resume-step-marker:hover {
    transform: none;
    box-shadow: none;
}

.resume-builder-steps li.is-complete > .resume-step-marker {
    color: white !important;
    background: var(--color-accent) !important;
    border-color: var(--color-accent);
    box-shadow: 0 0 0 3px var(--bg-accent-subtle);
}

.resume-builder-steps li.is-active > .resume-step-marker {
    color: white !important;
    background: color-mix(in srgb, var(--color-electric-violet) 78%, white) !important;
    border-color: color-mix(in srgb, var(--color-electric-violet) 78%, white);
    box-shadow: 0 0 0 3px color-mix(in srgb, var(--color-electric-violet) 18%, transparent);
}

.resume-builder-steps li.is-locked > .resume-step-marker,
.resume-builder-steps li.is-locked > .resume-step-marker:hover {
    color: #9ba69e !important;
    background: #f1f5f2 !important;
    border-color: #e2e9e3;
    cursor: not-allowed;
}

.resume-builder-steps li.is-available > .resume-step-marker {
    color: var(--color-accent) !important;
    background: var(--bg-surface) !important;
    border-color: var(--color-accent);
}

.resume-builder-steps li.is-available > .resume-step-marker:hover {
    background: var(--bg-accent-subtle) !important;
}

.resume-builder-steps .resume-step-marker:disabled { opacity: 1; }
.resume-builder-steps li.is-locked { color: #9ba69e; }
.resume-builder-steps li.is-active { color: var(--color-accent); font-weight: 700; }
.resume-builder-steps small { font-size: 0.78rem; }

@media (max-width: 600px) {
    .resume-builder-steps { display: none; padding-bottom: 1.25rem; margin-bottom: 1.5rem; }
    .resume-builder-steps li { gap: 0; }
    .resume-builder-steps small { display: none; }
    .resume-builder-steps li.is-active small {
        position: absolute;
        top: calc(100% + 0.25rem);
        left: 50%;
        display: block;
        transform: translateX(-50%);
        white-space: nowrap;
    }
}

@media screen {
    .resume-builder-steps .resume-step-marker {
        width: var(--resume-step-marker-size);
        min-width: var(--resume-step-marker-size);
        height: var(--resume-step-marker-size);
        min-height: var(--resume-step-marker-size);
        font-size: clamp(0.72rem, 0.68rem + 0.2vw, 0.82rem);
    }
    .resume-builder-steps::before,
    .resume-builder-steps li.is-complete:not(:last-child)::after {
        top: var(--resume-step-connector-offset);
    }
    .resume-builder-steps small {
        font-size: clamp(0.75rem, 0.7rem + 0.2vw, 0.82rem);
    }
}
`;

const ResumeBuilderStepper = ({
  steps,
  activeStep,
  maxUnlockedStep,
  isStepComplete,
  isLoading,
  onStepSelect,
}) => (
  <>
    <style>{resumeBuilderStepperStyles}</style>
    <ol
      className="resume-builder-steps"
      aria-label="Resume steps"
      style={{
        "--resume-step-count": steps.length,
        "--resume-step-inset": `${50 / steps.length}%`,
      }}
    >
      {steps.map((step, index) => {
        const isActive = index === activeStep;
        const isComplete = isStepComplete(index);
        const isLocked = index > maxUnlockedStep && !isComplete;
        const stateClass = isActive
          ? "is-active"
          : isComplete
            ? "is-complete"
            : isLocked
              ? "is-locked"
              : "is-available";

        return (
          <li key={step.label} className={stateClass}>
            <button
              className="resume-step-marker"
              type="button"
              onClick={() => onStepSelect(index)}
              disabled={isLoading || isLocked}
              aria-current={isActive ? "step" : undefined}
              aria-label={`${step.label}, step ${index + 1}${isLocked ? ", not complete" : ""}`}
            >
              {index + 1}
            </button>
            <small>{step.label}</small>
          </li>
        );
      })}
    </ol>
  </>
);

export default ResumeBuilderStepper;