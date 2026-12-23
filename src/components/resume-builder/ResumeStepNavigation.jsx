const ResumeStepNavigation = ({
  activeStep,
  reviewStepIndex,
  resumeLoadState,
  saveStatus,
  retryAfterUntil,
  onBack,
  onContinue,
  onSaveAndPrint,
}) => (
  <div className="resume-step-navigation">
    <button
      className="resume-back-button"
      type="button"
      onClick={onBack}
      disabled={resumeLoadState === "loading" || activeStep === 0}
    >
      Previous
    </button>
    {activeStep < reviewStepIndex && (
      <button
        className="resume-continue-button"
        type="button"
        onClick={onContinue}
        disabled={resumeLoadState === "loading"}
      >
        Next
      </button>
    )}
    {activeStep === reviewStepIndex && (
      <button
        className="pdf-btn"
        type="button"
        onClick={onSaveAndPrint}
        disabled={saveStatus === "saving" || resumeLoadState === "loading" || retryAfterUntil > Date.now()}
      >
        Download
      </button>
    )}
  </div>
);

export default ResumeStepNavigation;
