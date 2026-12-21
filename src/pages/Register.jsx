import { useState, useContext } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { UserContext } from "../context/UserContext";
import { FaEye, FaEyeSlash } from "react-icons/fa";
import {
  constrainUsernameInput,
  normalizeEmail,
  normalizeUsername,
  validateEmail,
  validateUsername,
  validateSignupPassword,
} from "../utils/authValidation.js";
import "../styles/form.css";

const Register = () => {
  const { register } = useContext(UserContext);
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    const normalizedUsername = normalizeUsername(username);
    const normalizedEmail = normalizeEmail(email);
    const nextErrors = {
      username: validateUsername(normalizedUsername),
      email: validateEmail(normalizedEmail),
      password: validateSignupPassword(password),
      confirmPassword: confirmPassword
        ? confirmPassword === password ? "" : "Passwords do not match."
        : "Confirm your password.",
    };
    setFieldErrors(nextErrors);

    if (Object.values(nextErrors).some(Boolean)) return;

    setUsername(normalizedUsername);
    setEmail(normalizedEmail);
    setIsSubmitting(true);

    try {
      await register(normalizedUsername, normalizedEmail, password);
      const templateId = searchParams.get("template");
      navigate(templateId ? "/dashboard/builder?template=" + encodeURIComponent(templateId) : "/dashboard");
    } catch (requestError) {
      const responseMessage = String(requestError.response?.data?.message || "");
      const looksLikeDuplicate = requestError.response?.status === 409 ||
        /already exists|already registered|duplicate/i.test(responseMessage);
      const message = requestError.code === "ECONNABORTED" || requestError.code === "ETIMEDOUT"
        ? "Request timed out. Please try again later."
        : looksLikeDuplicate
          ? "We couldn’t create an account with these details. If you already have an account, sign in instead."
          : responseMessage || "Unable to create your account. Please try again.";
      setError(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const setFieldValue = (field, value, setter) => {
    setter(value);
    setError("");
    setFieldErrors((current) => ({ ...current, [field]: "" }));
  };

  return (
    <div className="form-box">
      
    <div className="auth-container">
      <h2>Create an Account</h2>
      <p className="auth-subtitle">Join ResuMeUp today</p>
      {error && <p className="auth-error" role="alert">{error}</p>}
      <form onSubmit={handleSubmit} noValidate aria-busy={isSubmitting}>
        <input
          id="register-username"
          name="username"
          type="text"
          placeholder="Username"
          required
          aria-label="Username"
          aria-invalid={Boolean(fieldErrors.username)}
          aria-describedby={fieldErrors.username
            ? "register-username-hint register-username-error"
            : "register-username-hint"}
          autoComplete="username"
          maxLength={50}
          value={username}
          disabled={isSubmitting}
          onChange={(e) => setFieldValue("username", constrainUsernameInput(e.target.value), setUsername)}
          onBlur={() => {
            const normalizedUsername = normalizeUsername(username);
            setUsername(normalizedUsername);
            setFieldErrors((current) => ({ ...current, username: validateUsername(normalizedUsername) }));
          }}
        />
        <p className="auth-field-hint" id="register-username-hint">
          Start with a letter. Letters and numbers only; no spaces or symbols. Up to 50 characters.
        </p>
        {fieldErrors.username && <p className="auth-field-error" id="register-username-error" role="alert">{fieldErrors.username}</p>}

        <input
          id="register-email"
          name="email"
          type="email"
          placeholder="Email Address"
          required
          aria-label="Email address"
          aria-invalid={Boolean(fieldErrors.email)}
          aria-describedby={fieldErrors.email ? "register-email-error" : undefined}
          autoComplete="email"
          value={email}
          disabled={isSubmitting}
          onChange={(e) => setFieldValue("email", e.target.value, setEmail)}
          onBlur={() => {
            const normalizedEmail = normalizeEmail(email);
            setEmail(normalizedEmail);
            setFieldErrors((current) => ({ ...current, email: validateEmail(normalizedEmail) }));
          }}
        />
        {fieldErrors.email && <p className="auth-field-error" id="register-email-error" role="alert">{fieldErrors.email}</p>}

        <div className="password-input-wrapper">
          <input
            id="register-password"
            name="new-password"
            type={showPassword ? "text" : "password"}
            placeholder="Create Password"
            required
            aria-label="Create password"
            aria-invalid={Boolean(fieldErrors.password)}
            aria-describedby={fieldErrors.password
              ? "register-password-hint register-password-error"
              : "register-password-hint"}
            autoComplete="new-password"
            minLength={8}
            value={password}
            disabled={isSubmitting}
            onChange={(e) => {
              const nextPassword = e.target.value.replace(/\s/gu, "");
              setFieldValue("password", nextPassword, setPassword);
              if (confirmPassword) {
                setFieldErrors((current) => ({
                  ...current,
                  confirmPassword: nextPassword === confirmPassword ? "" : "Passwords do not match.",
                }));
              }
            }}
            onBlur={() => setFieldErrors((current) => ({
              ...current,
              password: validateSignupPassword(password),
            }))}
          />
          <button
            type="button"
            className="password-visibility-toggle"
            onClick={() => setShowPassword((visible) => !visible)}
            aria-label={showPassword ? "Hide password" : "Show password"}
            aria-pressed={showPassword}
            disabled={isSubmitting}
          >
            {showPassword ? <FaEyeSlash aria-hidden="true" /> : <FaEye aria-hidden="true" />}
          </button>
        </div>

        <p className="auth-field-hint" id="register-password-hint">
          Use at least 8 characters. Spaces are not allowed.
        </p>
        {fieldErrors.password && <p className="auth-field-error" id="register-password-error" role="alert">{fieldErrors.password}</p>}

        <div className="password-input-wrapper">
          <input
            id="register-confirm-password"
            name="confirm-password"
            type={showConfirmPassword ? "text" : "password"}
            placeholder="Confirm Password"
            required
            aria-label="Confirm password"
            aria-invalid={Boolean(fieldErrors.confirmPassword)}
            aria-describedby={fieldErrors.confirmPassword ? "register-confirm-password-error" : undefined}
            autoComplete="new-password"
            value={confirmPassword}
            disabled={isSubmitting}
            onChange={(e) => {
              const nextPassword = e.target.value.replace(/\s/gu, "");
              setFieldValue("confirmPassword", nextPassword, setConfirmPassword);
              setFieldErrors((current) => ({
                ...current,
                confirmPassword: nextPassword === password ? "" : "Passwords do not match.",
              }));
            }}
            onBlur={() => setFieldErrors((current) => ({
              ...current,
              confirmPassword: !confirmPassword
                ? "Confirm your password."
                : confirmPassword === password ? "" : "Passwords do not match.",
            }))}
          />
          <button
            type="button"
            className="password-visibility-toggle"
            onClick={() => setShowConfirmPassword((visible) => !visible)}
            aria-label={showConfirmPassword ? "Hide confirmation password" : "Show confirmation password"}
            aria-pressed={showConfirmPassword}
            disabled={isSubmitting}
          >
            {showConfirmPassword ? <FaEyeSlash aria-hidden="true" /> : <FaEye aria-hidden="true" />}
          </button>
        </div>
        {fieldErrors.confirmPassword && (
          <p className="auth-field-error" id="register-confirm-password-error" role="alert">
            {fieldErrors.confirmPassword}
          </p>
        )}

        <button type="submit" className="auth-btn" disabled={isSubmitting} aria-live="polite">
          {isSubmitting && <span className="auth-spinner" aria-hidden="true" />}
          <span>{isSubmitting ? "Creating account..." : "Register"}</span>
        </button>
      </form>

      <p className="form-footer">
        Already have an account? <Link to="/login">Login</Link>
      </p>
    </div>
    </div>
  );
};

export default Register;
