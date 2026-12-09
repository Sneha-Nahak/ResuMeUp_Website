import { useState, useContext } from "react";
import { Link, useNavigate } from "react-router-dom";
import { UserContext } from "../context/UserContext";
import { FaEye, FaEyeSlash } from "react-icons/fa";
import "../styles/form.css";

const DEMO_EMAIL = "johndoe.example@gmail.com";
const DEMO_PASSWORD = "john1234";

const Login = () => {
  const { login } = useContext(UserContext);
  const [email, setEmail] = useState(DEMO_EMAIL);
  const [password, setPassword] = useState(DEMO_PASSWORD);
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setIsSubmitting(true);

    try {
      await login(email, password);
      navigate("/dashboard");
    } catch (requestError) {
      const message = requestError.code === "ECONNABORTED" || requestError.code === "ETIMEDOUT"
        ? "Request timed out. Please try again later."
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
  };

  return (
    <div className="form-box">
    <div className="auth-container">
      <h2>Welcome Back</h2>
      <p className="auth-subtitle">Login to your account</p>
      <p className="demo-login-note">Demo credentials are prefilled. Reset the form to use your own.</p>
      {error && <p className="auth-error" role="alert">{error}</p>}
      <form onSubmit={handleSubmit} aria-busy={isSubmitting}>
        <input
          type="email"
          placeholder="Email Address"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />

        <div className="password-input-wrapper">
          <input
            type={showPassword ? "text" : "password"}
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          <button
            type="button"
            className="password-visibility-toggle"
            onClick={() => setShowPassword((visible) => !visible)}
            aria-label={showPassword ? "Hide password" : "Show password"}
            aria-pressed={showPassword}
          >
            {showPassword ? <FaEyeSlash aria-hidden="true" /> : <FaEye aria-hidden="true" />}
          </button>
        </div>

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
        Don’t have an account? <Link to="/register">Register</Link>
      </p>
    </div>
    </div>
  );
};

export default Login;
