const ResumeSaveBar = ({
  saveStatus,
  saveStatusMessage,
  resumeLoadState,
  retryAfterUntil,
  onRetry,
  onSave,
}) => (
  <div className="resume-save-bar">
    <span className={`resume-save-status is-${saveStatus}`} role="status" aria-live="polite">
      {saveStatusMessage}
    </span>
    {saveStatus === "error" && resumeLoadState !== "error" && (
      <button
        className="resume-retry-button"
        type="button"
        onClick={onRetry}
        disabled={retryAfterUntil > Date.now() || saveStatus === "saving"}
      >
        Retry
      </button>
    )}
    <button
      className="resume-save-button"
      type="button"
      onClick={onSave}
      disabled={resumeLoadState === "loading" || saveStatus === "saving" || retryAfterUntil > Date.now()}
    >
      Save draft
    </button>
  </div>
);

export default ResumeSaveBar;
