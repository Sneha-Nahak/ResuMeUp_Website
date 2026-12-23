import { useState, useContext } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { UserContext } from "../context/UserContext";
import TextField from "../components/TextField";
import { FaEye, FaEyeSlash } from "react-icons/fa";
import { normalizeEmail, validateEmail, validateLoginPassword } from "../utils/authValidation.js";
import "../styles/form.css";

const DEMO_EMAIL = "johndoe.example@gmail.com";
const DEMO_PASSWORD = "john1234";

const Login = () => {
  const { login } = useContext(UserContext);
  const [email, setEmail] = useState(DEMO_EMAIL);
  const [password, setPassword] = useState(DEMO_PASSWORD);
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    const normalizedEmail = normalizeEmail(email);
    const nextErrors = {
      email: validateEmail(normalizedEmail),
      password: validateLoginPassword(password),
    };
    setFieldErrors(nextErrors);

    if (Object.values(nextErrors).some(Boolean)) return;

    setIsSubmitting(true);

    try {
      await login(normalizedEmail, password);
      const templateId = searchParams.get("template");
      navigate(templateId ? "/dashboard/builder?template=" + encodeURIComponent(templateId) : "/dashboard");
    } catch (requestError) {
      const message = requestError.code === "ECONNABORTED" || requestError.code === "ETIMEDOUT"
        ? "Request timed out. Please try again later."
        : requestError.response?.status === 401
          ? "Email or password is incorrect. Check your details and try again."
          : requestError.response?.data?.message || "Unable to log in. Please try again.";
      setError(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const resetForm = () => {
    setEmail("");
    setPassword("");
    setShowPassword(false);
    setError("");
    setFieldErrors({});
  };

  return (
    <div className="form-box">
    <div className="auth-container">
      <h2>Welcome Back</h2>
      <p className="auth-subtitle">Login to your account</p>
      <p className="demo-login-note">Demo credentials are prefilled. Reset the form to use your own.</p>
      {error && <p className="auth-error" role="alert">{error}</p>}
      <form onSubmit={handleSubmit} noValidate aria-busy={isSubmitting}>
        <TextField
          variant="auth"
          id="login-email"
          name="email"
          type="email"
          placeholder="Email Address"
          required
          aria-label="Email address"
          error={fieldErrors.email}
          errorId="login-email-error"
          renderError={false}
          autoComplete="email"
          value={email}
          disabled={isSubmitting}
          onChange={(e) => {
            setEmail(e.target.value);
            setError("");
            setFieldErrors((current) => ({ ...current, email: "" }));
          }}
          onBlur={() => {
            const normalizedEmail = normalizeEmail(email);
            setEmail(normalizedEmail);
            setFieldErrors((current) => ({ ...current, email: validateEmail(normalizedEmail) }));
          }}
        />
        {fieldErrors.email && <p className="auth-field-error" id="login-email-error" role="alert">{fieldErrors.email}</p>}

        <div className="password-input-wrapper">
          <TextField
            variant="auth"
            id="login-password"
            name="password"
            type={showPassword ? "text" : "password"}
            placeholder="Password"
            required
            aria-label="Password"
            error={fieldErrors.password}
            errorId="login-password-error"
            renderError={false}
            autoComplete="current-password"
            value={password}
            disabled={isSubmitting}
            onChange={(e) => {
              setPassword(e.target.value);
              setError("");
              setFieldErrors((current) => ({ ...current, password: "" }));
            }}
            onBlur={() => setFieldErrors((current) => ({
              ...current,
              password: validateLoginPassword(password),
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
        {fieldErrors.password && <p className="auth-field-error" id="login-password-error" role="alert">{fieldErrors.password}</p>}

        <button type="submit" className="auth-btn" disabled={isSubmitting} aria-live="polite">
          {isSubmitting && <span className="auth-spinner" aria-hidden="true" />}
          <span>{isSubmitting ? "Logging in..." : "Login"}</span>
        </button>
        <button
          type="button"
          className="auth-reset-btn"
          onClick={resetForm}
          disabled={isSubmitting}
        >
          Reset form
        </button>
      </form>

      <p className="form-footer">
        Don’t have an account? <Link to={searchParams.get("template") ? "/register?template=" + encodeURIComponent(searchParams.get("template")) : "/register"}>Register</Link>
      </p>
    </div>
    </div>
  );
};

export default Login;
