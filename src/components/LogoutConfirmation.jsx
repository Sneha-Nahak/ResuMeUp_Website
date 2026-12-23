import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import styles from "../styles/logoutConfirmation.module.css";
import { cx } from "../utils/classNames";

const LogoutConfirmation = ({ onCancel, onConfirm }) => {
  const cancelButtonRef = useRef(null);
  const confirmButtonRef = useRef(null);

  useEffect(() => {
    const previouslyFocused = document.activeElement;
    cancelButtonRef.current?.focus();

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        onCancel();
        return;
      }

      if (event.key === "Tab" && event.shiftKey && document.activeElement === cancelButtonRef.current) {
        event.preventDefault();
        confirmButtonRef.current?.focus();
      } else if (event.key === "Tab" && !event.shiftKey && document.activeElement === confirmButtonRef.current) {
        event.preventDefault();
        cancelButtonRef.current?.focus();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      previouslyFocused?.focus?.();
    };
  }, [onCancel]);

  return createPortal(
    <div
      className={cx(styles, "logout-confirmation-overlay")}
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onCancel();
      }}
    >
      <section
        className={cx(styles, "logout-confirmation-dialog")}
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="logout-confirmation-title"
        aria-describedby="logout-confirmation-description"
      >
        <div className={cx(styles, "logout-confirmation-icon")} aria-hidden="true">!</div>
        <h2 id="logout-confirmation-title">Log out?</h2>
        <p id="logout-confirmation-description">Are you sure you want to log out of your account?</p>
        <div className={cx(styles, "logout-confirmation-actions")}>
          <button
            ref={cancelButtonRef}
            type="button"
            className={cx(styles, "logout-confirmation-button logout-confirmation-cancel")}
            onClick={onCancel}
          >
            Cancel
          </button>
          <button
            ref={confirmButtonRef}
            type="button"
            className={cx(styles, "logout-confirmation-button logout-confirmation-confirm")}
            onClick={onConfirm}
          >
            Log out
          </button>
        </div>
      </section>
    </div>,
    document.body
  );
};

export default LogoutConfirmation;