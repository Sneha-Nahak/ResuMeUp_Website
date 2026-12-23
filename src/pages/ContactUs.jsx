import { useContext, useState } from "react";
import { Link, Navigate } from "react-router-dom";
import {
  FaArrowRight,
  FaEnvelope,
  FaInfoCircle,
  FaPaperPlane,
  FaQuestionCircle,
} from "react-icons/fa";
import { UserContext } from "../context/UserContext";
import TextField from "../components/TextField";
import styles from "../styles/contactUs.module.css";
import { cx } from "../utils/classNames";

const SUPPORT_EMAIL = "support@resmeup.com";

const ContactUs = ({ dashboardMode = false }) => {
  const { user } = useContext(UserContext);
  const [form, setForm] = useState({
    name: "",
    email: "",
    topic: "Resume builder",
    message: "",
  });
  const [draftNotice, setDraftNotice] = useState(false);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
    setDraftNotice(false);
  };

  const handleSubmit = (event) => {
    event.preventDefault();

    const subject = encodeURIComponent("[ResuMeUp support] " + form.topic);
    const body = encodeURIComponent(
      "Name: " + form.name +
      "\nReply to: " + form.email +
      "\nTopic: " + form.topic +
      "\n\n" + form.message
    );

    setDraftNotice(true);
    window.location.href = "mailto:" + SUPPORT_EMAIL + "?subject=" + subject + "&body=" + body;
  };

  const PageContainer = dashboardMode ? "section" : "main";
  const faqPath = dashboardMode ? "/dashboard/faq" : "/faq";

  if (user && !dashboardMode) return <Navigate to="/dashboard/contact" replace />;

  return (
    <PageContainer className={cx(styles, "contact-page" + (dashboardMode ? " contact-page--dashboard" : ""))}>
      <div className={cx(styles, "contact-page-inner")}>
        <header className={cx(styles, "contact-intro")}>
          <div>
            <span className={cx(styles, "contact-eyebrow")}><FaEnvelope aria-hidden="true" /> RESUMEUP SUPPORT</span>
            <h1>How can we help?</h1>
            <p>Tell us what you need help with. We’ll make sure your message has the details needed to get you pointed in the right direction.</p>
          </div>
          <div className={cx(styles, "contact-intro-actions")}>
            <a className={cx(styles, "contact-email-pill")} href={"mailto:" + SUPPORT_EMAIL}>
              <span><FaEnvelope aria-hidden="true" /></span>
              <span><small>EMAIL SUPPORT</small><strong>{SUPPORT_EMAIL}</strong></span>
              <FaArrowRight aria-hidden="true" />
            </a>
          </div>
        </header>

        <div className={cx(styles, "contact-layout")}>
          <section className={cx(styles, "contact-form-card")} aria-labelledby="contact-form-title">
            <div className={cx(styles, "contact-card-heading")}>
              <span className={cx(styles, "contact-card-icon")}><FaPaperPlane aria-hidden="true" /></span>
              <div>
                <h2 id="contact-form-title">Send us a message</h2>
                <p>Complete the form and we’ll open a prepared email for you to review and send.</p>
              </div>
            </div>

            <form className={cx(styles, "contact-form")} onSubmit={handleSubmit}>
              <div className={cx(styles, "contact-form-row")}>
                <label className={cx(styles, "contact-field")}>
                  <span>Your name</span>
                  <TextField
                    variant="contact"
                    type="text"
                    name="name"
                    autoComplete="name"
                    value={form.name}
                    onChange={handleChange}
                    placeholder="Jane Smith"
                    required
                  />
                </label>
                <label className={cx(styles, "contact-field")}>
                  <span>Email address</span>
                  <TextField
                    variant="contact"
                    type="email"
                    name="email"
                    autoComplete="email"
                    value={form.email}
                    onChange={handleChange}
                    placeholder="you@example.com"
                    required
                  />
                </label>
              </div>

              <label className={cx(styles, "contact-field")}>
                <span>What do you need help with?</span>
                <select name="topic" value={form.topic} onChange={handleChange}>
                  <option>Resume builder</option>
                  <option>Saving or downloading</option>
                  <option>Account or sign in</option>
                  <option>Templates and formatting</option>
                  <option>Privacy or data</option>
                  <option>Something else</option>
                </select>
              </label>

              <label className={cx(styles, "contact-field")}>
                <span>Your message</span>
                <TextField
                  variant="contact"
                  multiline
                  name="message"
                  value={form.message}
                  onChange={handleChange}
                  placeholder="Describe what you were trying to do and what happened."
                  rows="6"
                  maxLength="3000"
                  required
                />
                <small className={cx(styles, "contact-character-count")}>{form.message.length}/3000</small>
              </label>

              <div className={cx(styles, "contact-form-footer")}>
                <p><FaInfoCircle aria-hidden="true" /> Please don’t include passwords or sensitive ID numbers.</p>
                <button type="submit" className={cx(styles, "contact-submit-button")}>
                  Open email draft <FaArrowRight aria-hidden="true" />
                </button>
              </div>
            </form>

            {draftNotice && (
              <p className={cx(styles, "contact-draft-notice")} role="status">
                Your email app should open with your details filled in. Review the message and send it there. If it doesn’t open, email us at{" "}
                <a href={"mailto:" + SUPPORT_EMAIL}>{SUPPORT_EMAIL}</a>.
              </p>
            )}
          </section>

          <aside className={cx(styles, "contact-help-column")}>
            <section className={cx(styles, "contact-help-card")}>
              <span className={cx(styles, "contact-side-icon")}><FaQuestionCircle aria-hidden="true" /></span>
              <span className={cx(styles, "contact-side-kicker")}>NEED AN ANSWER QUICKLY?</span>
              <h2>Start with the help center</h2>
              <p>Browse answers about creating, saving, and downloading your resume.</p>
              <Link to={faqPath}>Explore frequently asked questions <FaArrowRight aria-hidden="true" /></Link>
            </section>

            <section className={cx(styles, "contact-guidance-card")}>
              <h2>Help us help you</h2>
              <p>For a faster reply, include:</p>
              <ul>
                <li>The page or feature you were using</li>
                <li>What you expected to happen</li>
                <li>Any exact error message you saw</li>
              </ul>
              <p className={cx(styles, "contact-privacy-note")}>
                We only need details about the issue. Don’t send your password, government ID, or financial information.
              </p>
              <Link to="/privacy-&-policy">Read our Privacy Policy</Link>
            </section>
          </aside>
        </div>
      </div>
    </PageContainer>
  );
};

export default ContactUs;

