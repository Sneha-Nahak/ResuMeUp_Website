import { Link } from "react-router-dom";
import { useContext } from "react";
import styles from "../styles/footer.module.css";
import { cx } from "../utils/classNames";
import { FaLinkedin, FaGithub, FaEnvelope } from "react-icons/fa";
import { UserContext } from "../context/UserContext";

const Footer = () => {
  const { user } = useContext(UserContext);
  const contactPath = user ? "/dashboard/contact" : "/contact-us";

  return (
    <footer className={cx(styles, "main-footer")}>
      <div className={cx(styles, "footer-content")}>
        
        {/* Column 1: Brand Info */}
        <div className={cx(styles, "footer-section brand-info")}>
          <Link to="/" className={cx(styles, "footer-logo")}>ResuMeUp</Link>
          <p className={cx(styles, "tagline")}>Crafting your professional future, one resume at a time.</p>
          <div className={cx(styles, "social-links")}>
            <a href="https://linkedin.com" target="_blank" rel="noopener noreferrer"><FaLinkedin /></a>
            <a href="https://github.com" target="_blank" rel="noopener noreferrer"><FaGithub /></a>
            <a href="mailto:support@resmeup.com"><FaEnvelope /></a>
          </div>
        </div>

        {/* Column 2: Quick Links */}
        <div className={cx(styles, "footer-section")}>
          <h4>Quick Links</h4>
          <ul>
            <li><Link to="/">Home</Link></li>
            <li><Link to="/dashboard">Dashboard</Link></li>
            <li><Link to="/builder">Resume Builder</Link></li>
          </ul>
        </div>

        {/* Column 3: Resources */}
        <div className={cx(styles, "footer-section")}>
          <h4>Resources</h4>
          <ul>
            <li><Link to="/templates">Templates</Link></li>
            <li><Link to="/career-tips">Career Tips</Link></li>
            <li><Link to="/blog">Blog</Link></li>
          </ul>
        </div>

        {/* Column 4: Support */}
        <div className={cx(styles, "footer-section")}>
          <h4>Support</h4>
          <ul>
            <li><Link to="/faq">FAQ</Link></li>
            <li><Link to={contactPath}>Contact Us</Link></li>
            <li><Link to="/privacy-&-policy">Privacy Policy</Link></li>
            <li><Link to="/terms-of-service">Terms of Service</Link></li>
          </ul>
        </div>

      </div>

      <div className={cx(styles, "footer-bottom")}>
        <p>&copy; {new Date().getFullYear()} ResuMeUp. All rights reserved.</p>
      </div>
    </footer>
  );
};

export default Footer;
