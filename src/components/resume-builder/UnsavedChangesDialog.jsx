import { createPortal } from "react-dom";
import styles from "../../styles/resume-builder-dialog.module.css";
import { cx } from "../../utils/classNames";

const UnsavedChangesDialog = ({
  open,
  saveStatus,
  resumeLoadState,
  retryAfterUntil,
  onDismiss,
  onSave,
  onLeave,
}) => {
  if (!open) return null;

  return createPortal(
    <div
      className={cx(styles, "resume-unsaved-overlay")}
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onDismiss();
      }}
      onKeyDown={(event) => {
        if (event.key === "Escape") onDismiss();
      }}
    >
      <section
        className={cx(styles, "resume-unsaved-dialog")}
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="resume-unsaved-title"
        aria-describedby="resume-unsaved-description"
      >
        <button
          className={cx(styles, "resume-unsaved-close")}
          type="button"
          aria-label="Close unsaved changes dialog"
          title="Keep editing"
          onClick={onDismiss}
        >
          <span aria-hidden="true">×</span>
        </button>
        <h2 id="resume-unsaved-title">Unsaved changes</h2>
        <p id="resume-unsaved-description">
          You have unsaved changes. Save them before continuing, or quit and discard them.
        </p>
        {saveStatus === "error" && (
          <p className={cx(styles, "resume-unsaved-error")} role="status">
            {retryAfterUntil > Date.now()
              ? "The server asked us to wait before trying that save again."
              : "The latest save didn’t complete. You can try again."}
          </p>
        )}
        <div className={cx(styles, "resume-unsaved-actions")}>
          <button
            className={cx(styles, "resume-unsaved-save")}
            type="button"
            onClick={onSave}
            disabled={saveStatus === "saving" || resumeLoadState === "loading" || retryAfterUntil > Date.now()}
          >
            {saveStatus === "saving" ? "Saving…" : "Save changes"}
          </button>
          <button className={cx(styles, "resume-unsaved-stay")} type="button" onClick={onDismiss} autoFocus>
            Keep editing
          </button>
          <button
            className={cx(styles, "resume-unsaved-leave")}
            type="button"
            onClick={onLeave}
            disabled={saveStatus === "saving"}
          >
            Quit without saving
          </button>
        </div>
      </section>
    </div>,
    document.body
  );
};

export default UnsavedChangesDialog;
