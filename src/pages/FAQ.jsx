import { useContext, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { FaArrowRight, FaChevronDown, FaFileAlt, FaSearch } from "react-icons/fa";
import { UserContext } from "../context/UserContext";
import TextField from "../components/TextField";
import styles from "../styles/faq.module.css";
import { cx } from "../utils/classNames";

const faqCategories = [
  {
    id: "getting-started",
    label: "Getting started",
    questions: [
      {
        question: "Do I need an account to use the resume builder?",
        answer: "Yes. The builder is part of your signed-in workspace. Create an account or log in, then choose Resume builder from the dashboard sidebar. You can read this help page without signing in.",
      },
      {
        question: "How do I start a resume?",
        answer: "Register or log in, open Get started in your dashboard, then select Start your resume or Resume builder. The builder has seven steps: Contact, Education, Experience, Skills, Projects, Template, and Review. Use Next and Previous on any screen. On larger screens, you can also select unlocked steps in the stepper; it is hidden on small screens.",
      },
      {
        question: "The login form has values already filled in. What should I do?",
        answer: "The login screen may show demo values. Choose Reset form to clear them, then enter the email and password for your own account.",
      },
      {
        question: "What information can I add?",
        answer: "The builder has fields for your name and contact details, professional summary, education, work experience, skills, and projects. You can also add LinkedIn, GitHub, and project links.",
      },
    ],
  },
  {
    id: "using-the-builder",
    label: "Using the builder",
    questions: [
      {
        question: "How do I add or remove education, jobs, projects, or skills?",
        answer: "Select the circular plus button below a section to add an entry, and select Delete to remove one. A blank row is just a placeholder and is ignored when you save. The section heading remains in the resume preview even if it has no entries.",
      },
      {
        question: "Why do I see words like “School” or “Company” in my preview?",
        answer: "Those are placeholders for blank education, experience, or project entries. Empty rows are not saved, but their placeholders can still appear in the preview or downloaded resume. Fill in the row or delete it before downloading.",
      },
      {
        question: "Does the builder save my changes automatically?",
        answer: "No. Select Save draft to save your changes. Download also saves the current resume before opening your browser's print dialog. The status above the builder shows whether your changes are unsaved or saved.",
      },
      {
        question: "What happens if I move to another step before my changes are saved?",
        answer: "The builder asks what you want to do before you move with Next, Previous, an unlocked step, or dashboard navigation. Choose Save changes, Keep editing, or Quit without saving. Browser Back and Forward controls are guarded too. Closing or reloading the tab uses your browser’s confirmation prompt.",
      },
      {
        question: "Can I skip a step or move between steps?",
        answer: "Use Next and Previous on any screen. On larger screens, you can also select unlocked steps in the stepper; it is hidden on small screens. Contact requires your name and either an email address or phone number. Education, Experience, Projects, and Skills can be left empty, but once you start an Education, Experience, or Project entry, complete its required fields before continuing. You must choose a template before moving to Review.",
      },
      {
        question: "How do I enter education or job dates?",
        answer: "Select the date field and choose a month and year from the picker. For a current job, select I currently work here; the end date will show Present.",
      },
      {
        question: "Can I keep more than one resume in my account?",
        answer: "The current builder keeps one saved resume per account. Saving later edits updates that saved resume; there is not a separate version or duplicate-resume feature yet.",
      },
      {
        question: "How do I choose a resume template?",
        answer: "On the Template step, choose Modern, Classic, or Minimal. The live preview uses your current details. You can also open Templates from the dashboard sidebar and select Use this template to start the builder with that design selected.",
      },
      {
        question: "Can I customize the resume's accent color?",
        answer: "Modern lets you choose a preset accent color or open the custom color picker. Your choice updates the live preview and downloaded resume. Classic and Minimal stay monochrome and have no color controls.",
      },
      {
        question: "Can I add a profile photo?",
        answer: "The current builder does not support uploading a profile photo.",
      },
      {
        question: "Can I add certifications, awards, or custom sections?",
        answer: "The current form has dedicated sections for education, experience, skills, and projects. It does not yet have separate fields for certifications, awards, languages, or custom sections, so do not place those details in an unrelated field.",
      },
    ],
  },
  {
    id: "saving-and-downloading",
    label: "Saving & downloading",
    questions: [
      {
        question: "What is the difference between Save and Download?",
        answer: "Save draft stores your current work without downloading it. Download validates and saves the current resume, then opens your browser’s print dialog if saving succeeds.",
      },
      {
        question: "How do I download a PDF?",
        answer: "Complete the required entries and go to Review, then select Download. The builder saves first and opens your browser’s print dialog only if saving succeeds. Choose Save as PDF, check the preview, and select Save. The document is formatted for A4 paper.",
      },
      {
        question: "Will my saved resume load next time?",
        answer: "When you open the builder, it tries to load the last resume saved to your account. Log in with the same account and allow the request to finish. Unsaved changes from a previous session cannot be restored.",
      },
      {
        question: "Why did Download not open the print dialog?",
        answer: "Download opens the print dialog only after saving succeeds. Check that you are logged in, then try Save draft and Download again. A connection or server configuration problem can prevent saving; if it continues, contact support.",
      },
      {
        question: "Can I share a public link to my resume?",
        answer: "There is no public resume-sharing link in the current builder. Download the PDF and share it using a method you choose.",
      },
      {
        question: "Can I export an editable Word document?",
        answer: "The current Download action uses your browser’s print dialog. You can save a PDF or print the resume, but the site does not currently export a Word document.",
      },
      {
        question: "Can I edit my resume after downloading it?",
        answer: "Yes. Return to Resume builder, update the form, select Save draft, and download a fresh PDF. Saving updates the single resume kept in your account.",
      },
    ],
  },
  {
    id: "resume-writing",
    label: "Resume writing",
    questions: [
      {
        question: "What if I have little or no work experience?",
        answer: "Lead with relevant education, projects, internships, volunteering, freelance work, or campus activities. Describe what you did, the tools or skills you used, and the result. Do not label informal or academic work as employment if it was not.",
      },
      {
        question: "What should I write in my professional summary?",
        answer: "Use a few focused sentences to describe your role or target role, strongest relevant skills, and the value you can bring. Tailor it to each opportunity and keep claims specific and accurate.",
      },
      {
        question: "How should I describe my experience?",
        answer: "Start bullets with clear action verbs, explain the work and its result, and include numbers when you can support them. For example, say what you improved, how you contributed, and the measurable outcome—without guessing at metrics.",
      },
      {
        question: "How long should my resume be?",
        answer: "For many early-career applicants, one focused page is enough. A second page can make sense when you have substantial relevant experience. Keep the content useful and readable instead of shrinking the text to fit.",
      },
      {
        question: "Does ResuMeUp check ATS compatibility or score my resume?",
        answer: "The current builder does not provide an ATS score, keyword scan, or automatic grammar check. Use clear section headings, include relevant wording from the job description when it honestly matches your experience, and proofread the final PDF.",
      },
      {
        question: "Does the builder tailor my resume to each job automatically?",
        answer: "No. Review each job description and adjust your summary, skills, and experience yourself. Include relevant terms only when they accurately describe your background.",
      },
    ],
  },
  {
    id: "privacy-and-support",
    label: "Privacy & support",
    questions: [
      {
        question: "Where does my saved resume go?",
        answer: "When you select Save draft or Download, the builder sends your resume data to the ResuMeUp backend for your signed-in account. Review the Privacy Policy for information about how the site handles data.",
        link: { href: "/privacy-&-policy", label: "Read the Privacy Policy" },
      },
      {
        question: "What personal details should I include?",
        answer: "Include contact details that help an employer reach you, such as a professional email, phone number, and relevant profile links. A city or region is usually enough for location. Do not add sensitive identifiers such as government ID numbers or financial details.",
      },
      {
        question: "Where can I get help if something is not working?",
        answer: "Try saving again while signed in and check your connection. If the problem continues, use the Contact Us page and describe what you were doing and any error message you saw.",
        link: { href: "/contact-us", label: "Contact support" },
      },
    ],
  },
];

const FAQ = ({ dashboardMode = false }) => {
  const { user } = useContext(UserContext);
  const contactPath = dashboardMode || user ? "/dashboard/contact" : "/contact-us";
  const [searchQuery, setSearchQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState("all");

  const filteredCategories = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return faqCategories
      .filter((category) => activeCategory === "all" || category.id === activeCategory)
      .map((category) => ({
        ...category,
        questions: category.questions.filter((item) =>
          !query || (category.label + " " + item.question + " " + item.answer)
            .toLowerCase()
            .includes(query)
        ),
      }))
      .filter((category) => category.questions.length > 0);
  }, [activeCategory, searchQuery]);

  const resultCount = filteredCategories.reduce(
    (total, category) => total + category.questions.length,
    0
  );

  return (
    <section className={cx(styles, "faq-page" + (dashboardMode ? " faq-page--dashboard" : ""))} aria-labelledby="faq-title">
      <div className={cx(styles, "faq-page-inner")}>
        <header className={cx(styles, "faq-hero")}>
          <div className={cx(styles, "faq-hero-copy")}>
            <span className={cx(styles, "faq-eyebrow")}><FaFileAlt aria-hidden="true" /> RESUME BUILDER HELP</span>
            <h1 id="faq-title">Good questions.<br /><span>Stronger resumes.</span></h1>
            <p>Find clear answers for getting started, using the builder, saving your work, and polishing your resume.</p>
            <div className={cx(styles, "faq-search")} role="search">
              <FaSearch aria-hidden="true" />
              <TextField
                variant="search"
                type="search"
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
                placeholder="Search questions and answers"
                aria-label="Search questions and answers"
              />
              {searchQuery && (
                <button type="button" onClick={() => setSearchQuery("")} aria-label="Clear search">
                  Clear
                </button>
              )}
            </div>
            <p className={cx(styles, "faq-result-count")} role="status">
              {resultCount} {resultCount === 1 ? "answer" : "answers"}{searchQuery ? " found" : " available"}
            </p>
          </div>

          <aside className={cx(styles, "faq-start-card")}>
            <span className={cx(styles, "faq-start-icon")}><FaFileAlt aria-hidden="true" /></span>
            <span className={cx(styles, "faq-start-kicker")}>NEW TO RESUMEUP?</span>
            <h2>Build your resume in three parts</h2>
            <ol>
              <li><span>01</span> Add your contact and career details</li>
              <li><span>02</span> Choose a template and preview your resume</li>
              <li><span>03</span> Save a draft or download a PDF</li>
            </ol>
            <Link to="/dashboard/builder" className={cx(styles, "faq-builder-link")}>
              Open resume builder <FaArrowRight aria-hidden="true" />
            </Link>
          </aside>
        </header>

        <nav className={cx(styles, "faq-category-filters")} aria-label="Filter FAQ by topic">
          <button
            type="button"
            className={cx(styles, "faq-filter" + (activeCategory === "all" ? " active" : ""))}
            aria-pressed={activeCategory === "all"}
            onClick={() => setActiveCategory("all")}
          >
            All topics
          </button>
          {faqCategories.map((category) => (
            <button
              key={category.id}
              type="button"
              className={cx(styles, "faq-filter" + (activeCategory === category.id ? " active" : ""))}
              aria-pressed={activeCategory === category.id}
              onClick={() => setActiveCategory(category.id)}
            >
              {category.label}
            </button>
          ))}
        </nav>

        <div className={cx(styles, "faq-content")}>
          {filteredCategories.length > 0 ? (
            filteredCategories.map((category) => (
              <section className={cx(styles, "faq-topic")} id={"faq-" + category.id} key={category.id}>
                <div className={cx(styles, "faq-topic-heading")}>
                  <div><span>RESUMEUP GUIDE</span><h2>{category.label}</h2></div>
                  <span className={cx(styles, "faq-topic-count")}>{category.questions.length} topics</span>
                </div>
                <div className={cx(styles, "faq-question-list")}>
                  {category.questions.map((item, index) => (
                    <details className={cx(styles, "faq-question")} key={item.question}>
                      <summary>
                        <span className={cx(styles, "faq-question-number")}>{String(index + 1).padStart(2, "0")}</span>
                        <span className={cx(styles, "faq-question-title")}>{item.question}</span>
                        <FaChevronDown className={cx(styles, "faq-question-chevron")} aria-hidden="true" />
                      </summary>
                      <div className={cx(styles, "faq-answer")}>
                        <p>{item.answer}</p>
                        {item.link && (
                          <Link to={item.link.href === "/contact-us" ? contactPath : item.link.href}>
                            {item.link.label} <FaArrowRight aria-hidden="true" />
                          </Link>
                        )}
                      </div>
                    </details>
                  ))}
                </div>
              </section>
            ))
          ) : (
            <div className={cx(styles, "faq-empty-state")}>
              <span className={cx(styles, "faq-start-icon")}><FaSearch aria-hidden="true" /></span>
              <h2>No answers match that search</h2>
              <p>Try a different word or reset the filters to browse every topic.</p>
              <button type="button" onClick={() => { setSearchQuery(""); setActiveCategory("all"); }}>
                Show all questions
              </button>
            </div>
          )}
        </div>

        <footer className={cx(styles, "faq-contact-card")}>
          <div>
            <span className={cx(styles, "faq-contact-kicker")}>NEED MORE HELP?</span>
            <h2>We’re here to help you move forward.</h2>
            <p>Tell us what you’re trying to do and include any error message you see.</p>
          </div>
          <Link to={contactPath}>Contact support <FaArrowRight aria-hidden="true" /></Link>
        </footer>
      </div>
    </section>
  );
};

export default FAQ;


