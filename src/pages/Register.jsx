import { useState, useContext } from "react";
import { Link, useNavigate } from "react-router-dom";
import { UserContext } from "../context/UserContext";
import { FaEye, FaEyeSlash } from "react-icons/fa";
import "../styles/form.css";

const Register = () => {
  const { register } = useContext(UserContext);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setIsSubmitting(true);

    try {
      await register(name, email, password);
      navigate("/dashboard");
    } catch (requestError) {
      const message = requestError.code === "ECONNABORTED" || requestError.code === "ETIMEDOUT"
        ? "Request timed out. Please try again later."
        : requestError.response?.data?.message || "Unable to create your account. Please try again.";
      setError(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="form-box">
      
    <div className="auth-container">
      <h2>Create an Account</h2>
      <p className="auth-subtitle">Join ResuMeUp today</p>
      {error && <p className="auth-error" role="alert">{error}</p>}
      <form onSubmit={handleSubmit} aria-busy={isSubmitting}>
        <input
          type="text"
          placeholder="Full Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />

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
            placeholder="Create Password"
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
