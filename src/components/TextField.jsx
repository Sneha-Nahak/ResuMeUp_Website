import { useId, useState } from "react";

export const TextFieldStyles = () => (
  <style>{`
    .text-field {
      display: block;
      width: 100%;
      min-width: 0;
      box-sizing: border-box;
      margin: 0;
      padding: 0.85rem 1rem;
      color: var(--text-primary);
      background: var(--bg-surface);
      border: 1px solid var(--border-subtle);
      border-radius: var(--border-radius, 0.5rem);
      box-shadow: inset 0 1px 3px color-mix(in srgb, var(--bg-dark) 5%, transparent);
      font-family: inherit;
      font-size: 1rem;
      font-weight: 400;
      line-height: 1.45;
      transition: border-color 0.2s ease, box-shadow 0.2s ease, background-color 0.2s ease;
    }

    .text-field::placeholder {
      color: var(--text-secondary, #7b877f);
      opacity: 1;
    }

    .text-field:focus {
      outline: none;
      border-color: var(--color-accent);
      box-shadow: 0 0 0 3px var(--bg-accent-subtle);
    }

    .text-field:disabled {
      cursor: not-allowed;
      opacity: 0.65;
    }

    .text-field--multiline {
      min-height: 6rem;
      resize: vertical;
    }

    .text-field--builder {
      padding: 0.9rem 1rem;
      border-radius: var(--border-radius, 8px);
      box-shadow: inset 0 1px 3px color-mix(in srgb, var(--bg-dark) 5%, transparent);
    }

    .text-field--builder:focus {
      box-shadow: 0 0 0 3px var(--bg-accent-subtle), inset 0 1px 3px color-mix(in srgb, var(--bg-dark) 5%, transparent);
    }

    .text-field--builder[aria-invalid="true"] {
      border-color: #a33636;
      box-shadow: 0 0 0 1px #a33636;
    }

    .text-field--auth {
      margin: 0.6rem 0;
      padding: 0.9rem 1rem;
      border-radius: 8px;
      font-size: 1rem;
      box-shadow: none;
    }

    .text-field--auth:focus {
      box-shadow: 0 0 6px var(--bg-accent-subtle);
    }

    .text-field--auth[aria-invalid="true"] {
      border-color: #b42318;
    }

    .text-field--auth[aria-invalid="true"]:focus {
      box-shadow: 0 0 0 3px rgba(180, 35, 24, 0.12);
    }

    .text-field--contact {
      padding: 0.75rem 0.8rem;
      color: #25352b;
      background: #fbfdfb;
      border-color: #dce7de;
      border-radius: 0.65rem;
      box-shadow: none;
      font-size: 0.75rem;
    }

    .text-field--contact:focus {
      background: #fff;
    }

    .text-field--contact.text-field--multiline {
      min-height: 8.5rem;
      line-height: 1.6;
    }

    .text-field--contact::placeholder {
      color: #9aa49c;
    }

    .text-field--search {
      height: 3rem;
      padding: 0;
      color: var(--text-primary);
      background: transparent;
      border: 0;
      box-shadow: none;
      font: inherit;
      font-size: 0.78rem;
    }

    .text-field--search:focus {
      border: 0;
      box-shadow: none;
    }

    .text-field--search::placeholder {
      color: #89958c;
    }

    .text-field__hint,
    .text-field__error {
      display: block;
      line-height: 1.4;
    }

    .text-field__hint {
      margin: 0.15rem 0 0.45rem;
      color: #6e7b71;
      font-size: 0.75rem;
      font-weight: 400;
    }

    .text-field__hint.auth-field-hint {
      margin: -0.2rem 0 0.55rem;
      color: #6e7b71;
      font-size: 0.72rem;
      text-align: left;
    }

    .text-field__error {
      margin: 0.35rem 0.15rem 0;
      color: #a33636;
      font-size: 0.8rem;
      font-weight: 400;
    }

    .text-field__error.auth-field-error {
      margin: 0.1rem 0 0.45rem;
      color: #b42318;
      font-size: 0.76rem;
      text-align: left;
    }

    .text-field__error.resume-field-error {
      margin: 0.35rem 0.15rem 0;
      color: #a33636;
      font-size: 0.8rem;
    }

    @media (max-width: 700px) {
      .text-field--contact {
        font-size: 0.78rem;
      }
    }
  `}</style>
);

const TextField = ({
  as = "input",
  multiline = false,
  variant = "default",
  className = "",
  value,
  type = "text",
  error,
  validate,
  validationMode = "blur",
  showValidation = false,
  errorId,
  errorClassName = "",
  renderError = true,
  errorRole = "alert",
  helperText,
  helperId,
  helperClassName = "",
  onChange,
  onBlur,
  "aria-describedby": providedDescribedBy,
  "aria-invalid": providedInvalid,
  ...controlProps
}) => {
  const generatedId = useId();
  const fieldId = controlProps.id || generatedId;
  const [touched, setTouched] = useState(false);
  const [changed, setChanged] = useState(false);
  const Control = multiline || as === "textarea" ? "textarea" : as;
  const shouldValidate = showValidation || (validationMode === "change" && changed) || (validationMode === "blur" && touched);
  const validationError = shouldValidate && validate ? validate(value) : "";
  const resolvedError = error === undefined ? validationError : error;
  const errorMessage = typeof resolvedError === "string" ? resolvedError : resolvedError ? String(resolvedError) : "";
  const resolvedErrorId = errorId || `${fieldId}-error`;
  const resolvedHelperId = helperId || `${fieldId}-hint`;
  const describedBy = [
    providedDescribedBy,
    helperText ? resolvedHelperId : "",
    errorMessage ? resolvedErrorId : "",
  ].filter(Boolean).join(" ") || undefined;
  const classNames = [
    "text-field",
    `text-field--${variant}`,
    Control === "textarea" ? "text-field--multiline" : "",
    className,
  ].filter(Boolean).join(" ");

  const handleBlur = (event) => {
    if (validate && validationMode === "blur") setTouched(true);
    onBlur?.(event);
  };

  const handleChange = (event) => {
    if (validationMode === "change") setChanged(true);
    onChange?.(event);
  };

  return (
    <>
      <Control
        {...controlProps}
        id={fieldId}
        type={Control === "textarea" ? undefined : type}
        className={classNames}
        value={value}
        aria-invalid={Boolean(errorMessage) || providedInvalid || undefined}
        aria-describedby={describedBy}
        onChange={handleChange}
        onBlur={handleBlur}
      />
      {helperText && (
        <small id={resolvedHelperId} className={"text-field__hint " + helperClassName}>
          {helperText}
        </small>
      )}
      {renderError && errorMessage && (
        <small id={resolvedErrorId} className={"text-field__error " + errorClassName} role={errorRole}>
          {errorMessage}
        </small>
      )}
    </>
  );
};

export default TextField;
