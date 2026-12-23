import { useCallback, useContext, useEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import {
  FaArrowRight, FaBars, FaBookOpen, FaBriefcase, FaCheckCircle,
  FaChevronRight, FaEnvelope, FaFileAlt, FaHome, FaArrowUp, FaLifeRing, FaLightbulb,
  FaQuestionCircle, FaTimes, FaUserCircle,
} from "react-icons/fa";
import { UserContext } from "../context/UserContext";
import LogoutConfirmation from "../components/LogoutConfirmation.jsx";
import ResumeBuilder from "./ResumeBuilder";
import Templates from "./Templates";
import FAQ from "./FAQ";
import ContactUs from "./ContactUs";
import styles from "../styles/dashboard.module.css";
import { cx } from "../utils/classNames";

const navigation = [
  { key: "start", label: "Get started", to: "/dashboard", icon: FaHome, end: true },
  { key: "builder", label: "Resume builder", to: "/dashboard/builder", icon: FaFileAlt },
  { key: "templates", label: "Templates", to: "/dashboard/templates", icon: FaBookOpen },
];

const Dashboard = () => {
  const { user, logout } = useContext(UserContext);
  const navigate = useNavigate();
  const location = useLocation();
  const [logoutOpen, setLogoutOpen] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [profileHovered, setProfileHovered] = useState(false);
  const [profileDismissed, setProfileDismissed] = useState(false);
  const profileMenuRef = useRef(null);
  const resumeNavigationGuardRef = useRef(null);
  const currentLocationRef = useRef(location);
  const currentHistoryStateRef = useRef(window.history.state);
  const allowNextPopRef = useRef(false);
  currentLocationRef.current = location;
  currentHistoryStateRef.current = window.history.state;
  const pathParts = location.pathname.split("/").filter(Boolean);
  const pageKey = pathParts[1] || "start";
  const pageKeyRef = useRef(pageKey);
  pageKeyRef.current = pageKey;
  const currentNav = navigation.find((item) => item.key === pageKey);
  const title = pageKey === "faq"
    ? "Frequently asked questions"
    : pageKey === "contact"
      ? "Contact Us"
      : currentNav?.label || "Get started";
  const firstName = user?.name?.trim().split(/\s+/)[0] || "there";
  const initials = user?.name?.trim().split(/\s+/).slice(0, 2).map((part) => part[0]).join("").toUpperCase() || "U";
  const profileVisible = profileOpen || (profileHovered && !profileDismissed);

  const registerResumeNavigationGuard = useCallback((guard) => {
    resumeNavigationGuardRef.current = guard;
    return () => {
      if (resumeNavigationGuardRef.current === guard) resumeNavigationGuardRef.current = null;
    };
  }, []);

  useEffect(() => {
    const dismissProfileMenu = (event) => {
      if (!profileMenuRef.current?.contains(event.target)) {
        setProfileOpen(false);
        setProfileDismissed(false);
      }
    };
    const handleProfileKeyDown = (event) => {
      if (event.key === "Escape") {
        setProfileOpen(false);
        setProfileDismissed(true);
      }
    };

    document.addEventListener("pointerdown", dismissProfileMenu);
    document.addEventListener("keydown", handleProfileKeyDown);
    return () => {
      document.removeEventListener("pointerdown", dismissProfileMenu);
      document.removeEventListener("keydown", handleProfileKeyDown);
    };
  }, []);

  const handleLogout = () => {
    setLogoutOpen(false);
    logout();
    navigate("/login");
  };
  const closeMobileNav = () => setMobileNavOpen(false);
  const requestLogout = () => {
    const openLogoutDialog = () => setLogoutOpen(true);
    const guard = resumeNavigationGuardRef.current;
    if (pageKey === "builder" && guard?.isDirty()) guard.request(openLogoutDialog);
    else openLogoutDialog();
  };

  const handleDashboardLinkCapture = (event) => {
    if (
      pageKey !== "builder" ||
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    ) return;

    const anchor = event.target instanceof Element ? event.target.closest("a[href]") : null;
    if (!anchor || anchor.target === "_blank" || anchor.hasAttribute("download")) return;

    const target = new URL(anchor.href, window.location.href);
    if (target.origin !== window.location.origin || target.pathname === location.pathname) return;

    const guard = resumeNavigationGuardRef.current;
    if (!guard?.isDirty()) return;

    event.preventDefault();
    guard.request(() => {
      closeMobileNav();
      navigate(target.pathname + target.search + target.hash);
    });
  };

  useEffect(() => {
    const guardBrowserHistory = (event) => {
      if (allowNextPopRef.current) {
        allowNextPopRef.current = false;
        return;
      }
      if (pageKeyRef.current !== "builder") return;

      const guard = resumeNavigationGuardRef.current;
      if (!guard?.isDirty()) return;

      const current = currentLocationRef.current;
      const targetPath = window.location.pathname;
      if (targetPath === current.pathname) return;

      const target = targetPath + window.location.search + window.location.hash;
      const currentPath = current.pathname + current.search + current.hash;
      const currentState = currentHistoryStateRef.current;
      const isBackNavigation = Number.isInteger(currentState?.idx) &&
        Number.isInteger(event.state?.idx) && event.state.idx < currentState.idx;

      event.stopImmediatePropagation();
      window.history.pushState(currentState, "", currentPath);
      guard.request(() => {
        if (isBackNavigation) {
          allowNextPopRef.current = true;
          window.history.back();
        } else {
          navigate(target, { replace: true });
        }
      });
    };

    window.addEventListener("popstate", guardBrowserHistory, true);
    return () => window.removeEventListener("popstate", guardBrowserHistory, true);
  }, [navigate]);

  let page = <GetStartedPage firstName={firstName} />;
  if (pageKey === "builder") page = <ResumeBuilder registerNavigationGuard={registerResumeNavigationGuard} />;
  if (pageKey === "templates") page = <Templates />;
  if (pageKey === "faq") page = <FAQ dashboardMode />;
  if (pageKey === "contact") page = <ContactUs dashboardMode />;

  return (
    <div
      className={cx(styles, "dashboard-shell", mobileNavOpen && "dashboard-nav-open")}
      onClickCapture={handleDashboardLinkCapture}
    >
      <aside className={cx(styles, "dashboard-sidebar")} aria-label="Dashboard navigation">
        <Link className={cx(styles, "dashboard-brand")} to="/dashboard" onClick={closeMobileNav}>
          <img className={cx(styles, "dashboard-brand-mark")} src="/resumemeup-mark.svg" alt="" aria-hidden="true" />
          <span>ResuMeUp</span>
        </Link>

        <div className={cx(styles, "dashboard-workspace-label")}>WORKSPACE</div>
        <nav className={cx(styles, "dashboard-nav")}>
          {navigation.map(({ key, label, to, icon: Icon, end }) => (
            <NavLink
              key={key}
              to={to}
              end={end}
              className={({ isActive }) => cx(styles, "dashboard-nav-link", isActive && "active")}
              onClick={closeMobileNav}
            >
              <Icon aria-hidden="true" />
              <span>{label}</span>
              {key === "builder" && <span className={cx(styles, "dashboard-nav-dot")} />}
            </NavLink>
          ))}
        </nav>

        <div className={cx(styles, "dashboard-workspace-label dashboard-help-label")}>SUPPORT</div>
        <NavLink
          to="/dashboard/faq"
          className={({ isActive }) => cx(styles, "dashboard-nav-link", isActive && "active")}
          onClick={closeMobileNav}
        >
          <FaQuestionCircle aria-hidden="true" />
          <span>Help & FAQ</span>
        </NavLink>

        <NavLink
          to="/dashboard/contact"
          className={({ isActive }) => cx(styles, "dashboard-nav-link", isActive && "active")}
          onClick={closeMobileNav}
        >
          <FaEnvelope aria-hidden="true" />
          <span>Contact Us</span>
        </NavLink>
        <div className={cx(styles, "dashboard-sidebar-spacer")} />
        <Link className={cx(styles, "dashboard-support-card")} to="/dashboard/faq" onClick={closeMobileNav}>
          <span className={cx(styles, "dashboard-support-icon")}><FaLifeRing aria-hidden="true" /></span>
          <span className={cx(styles, "dashboard-support-copy")}><strong>Need a hand?</strong><span>Visit the help center</span></span>
          <FaChevronRight className={cx(styles, "dashboard-support-arrow")} aria-hidden="true" />
        </Link>

        <div className={cx(styles, "dashboard-account")}>
          <span className={cx(styles, "dashboard-avatar")}>{initials}</span>
          <span className={cx(styles, "dashboard-account-copy")}>
            <strong>{user?.name || "Your account"}</strong>
            <span>{user?.email || "Signed in"}</span>
          </span>
          <button className={cx(styles, "dashboard-logout-button")} type="button" aria-label="Log out" title="Log out" onClick={requestLogout}>
            <span>Log out</span>
          </button>
        </div>
      </aside>

      {mobileNavOpen && <button className={cx(styles, "dashboard-sidebar-scrim")} type="button" aria-label="Close dashboard navigation" onClick={closeMobileNav} />}

      <main className={cx(styles, "dashboard-main")}>
        <header className={cx(styles, "dashboard-topbar")}>
          <div className={cx(styles, "dashboard-topbar-left")}>
            <button
              className={cx(styles, "dashboard-menu-toggle")}
              type="button"
              aria-label={mobileNavOpen ? "Close navigation" : "Open navigation"}
              aria-expanded={mobileNavOpen}
              onClick={() => setMobileNavOpen((open) => !open)}
            >
              {mobileNavOpen ? <FaTimes /> : <FaBars />}
            </button>
            <div className={cx(styles, "dashboard-breadcrumb")}>
              <span>Workspace</span><FaChevronRight aria-hidden="true" /><strong>{title}</strong>
            </div>
          </div>
          <div className={cx(styles, "dashboard-topbar-actions")}>
            <div
              ref={profileMenuRef}
              className={cx(styles, "dashboard-profile-menu", profileVisible && "is-open")}
              onMouseEnter={() => setProfileHovered(true)}
              onMouseLeave={() => {
                setProfileHovered(false);
                setProfileDismissed(false);
              }}
              onBlur={(event) => {
                if (!event.currentTarget.contains(event.relatedTarget)) {
                  setProfileOpen(false);
                  setProfileDismissed(false);
                }
              }}
            >
              <button
                className={cx(styles, "dashboard-topbar-avatar")}
                type="button"
                aria-label={profileVisible ? "Hide account details" : "Show account details"}
                aria-controls="dashboard-profile-popover"
                aria-expanded={profileVisible}
                title="Account details"
                onClick={() => {
                  setProfileOpen(!profileVisible);
                  setProfileDismissed(profileVisible);
                }}
              >
                {initials}
              </button>
              <div className={cx(styles, "dashboard-profile-popover")} id="dashboard-profile-popover">
                <div className={cx(styles, "dashboard-profile-details")}>
                  <strong>{user?.name || "Your account"}</strong>
                  <span>{user?.email || "Signed in"}</span>
                </div>
                <div className={cx(styles, "dashboard-profile-divider")} aria-hidden="true" />
                <button
                  className={cx(styles, "dashboard-profile-logout")}
                  type="button"
                  onClick={requestLogout}
                >
                  Log out
                </button>
              </div>
            </div>
          </div>
        </header>

        <div className={cx(styles, "dashboard-content")} key={pageKey}>{page}</div>
      </main>

      {logoutOpen && (
        <LogoutConfirmation onCancel={() => setLogoutOpen(false)} onConfirm={handleLogout} />
      )}
    </div>
  );
};

const GetStartedPage = ({ firstName }) => (
  <div className={cx(styles, "dashboard-home")}>
    <section className={cx(styles, "dashboard-welcome")}>
      <div className={cx(styles, "dashboard-welcome-copy")}>
        <span className={cx(styles, "dashboard-eyebrow")}><FaFileAlt aria-hidden="true" /> YOUR CAREER WORKSPACE</span>
        <h1>Welcome back, {firstName}.</h1>
        <p>Build a resume that makes your next move feel closer. Start with the essentials and shape it at your own pace.</p>
        <div className={cx(styles, "dashboard-welcome-actions")}>
          <Link className={cx(styles, "dashboard-primary-action")} to="/dashboard/builder">Start your resume <FaArrowRight aria-hidden="true" /></Link>
          <span className={cx(styles, "dashboard-private-note")}><FaCheckCircle aria-hidden="true" /> Your progress is yours to shape</span>
        </div>
      </div>
      <div className={cx(styles, "dashboard-welcome-art")} aria-hidden="true">
        <div className={cx(styles, "dashboard-art-glow")} />
        <div className={cx(styles, "dashboard-art-sheet dashboard-art-sheet-back")} />
        <div className={cx(styles, "dashboard-art-sheet dashboard-art-sheet-front")}>
          <div className={cx(styles, "dashboard-art-sheet-heading")}><span /><span /></div>
          <div className={cx(styles, "dashboard-art-avatar")}><FaUserCircle /></div>
          <div className={cx(styles, "dashboard-art-line dashboard-art-line-long")} />
          <div className={cx(styles, "dashboard-art-line dashboard-art-line-medium")} />
          <div className={cx(styles, "dashboard-art-divider")} />
          <div className={cx(styles, "dashboard-art-label")}>EXPERIENCE</div>
          <div className={cx(styles, "dashboard-art-line dashboard-art-line-long")} />
          <div className={cx(styles, "dashboard-art-line dashboard-art-line-short")} />
          <div className={cx(styles, "dashboard-art-check")}><FaCheckCircle /></div>
        </div>
        <span className={cx(styles, "dashboard-art-spark dashboard-art-spark-one")}><FaArrowUp /></span>
        <span className={cx(styles, "dashboard-art-spark dashboard-art-spark-two")}><FaCheckCircle /></span>
      </div>
    </section>

    <section className={cx(styles, "dashboard-section")}>
      <div className={cx(styles, "dashboard-section-heading")}>
        <div><span className={cx(styles, "dashboard-section-kicker")}>A GREAT PLACE TO BEGIN</span><h2>Make your next step count</h2></div>
        <p>Everything you need to put your experience into words.</p>
      </div>
      <div className={cx(styles, "dashboard-action-grid")}>
        <Link className={cx(styles, "dashboard-action-card dashboard-action-card-featured")} to="/dashboard/builder">
          <span className={cx(styles, "dashboard-action-icon")}><FaFileAlt /></span><span className={cx(styles, "dashboard-card-arrow")}><FaArrowRight /></span>
          <strong>Create your resume</strong><span>Bring your experience, skills, and goals together in one clear story.</span>
          <em>Open resume builder <FaChevronRight /></em>
        </Link>
        <Link className={cx(styles, "dashboard-action-card")} to="/dashboard/templates">
          <span className={cx(styles, "dashboard-action-icon dashboard-action-icon-mint")}><FaBookOpen /></span><span className={cx(styles, "dashboard-card-arrow")}><FaArrowRight /></span>
          <strong>Explore templates</strong><span>Find a format that helps your strengths stand out.</span>
          <em>Browse templates <FaChevronRight /></em>
        </Link>
        <Link className={cx(styles, "dashboard-action-card")} to="/dashboard/faq">
          <span className={cx(styles, "dashboard-action-icon dashboard-action-icon-violet")}><FaLightbulb /></span><span className={cx(styles, "dashboard-card-arrow")}><FaArrowRight /></span>
          <strong>Get helpful answers</strong><span>See guidance for getting started with your resume.</span>
          <em>Visit help center <FaChevronRight /></em>
        </Link>
      </div>
    </section>

    <section className={cx(styles, "dashboard-bottom-grid")}>
      <div className={cx(styles, "dashboard-steps-card")}>
        <div className={cx(styles, "dashboard-bottom-heading")}>
          <span className={cx(styles, "dashboard-bottom-icon")}><FaBriefcase /></span>
          <div><span className={cx(styles, "dashboard-section-kicker")}>YOUR PLAN</span><h2>A simple path to a stronger resume</h2></div>
        </div>
        <div className={cx(styles, "dashboard-steps-list")}>
          <div className={cx(styles, "dashboard-step")}><span className={cx(styles, "dashboard-step-number")}>01</span><div><strong>Gather your story</strong><span>Add your contact details, experience, and education.</span></div></div>
          <div className={cx(styles, "dashboard-step")}><span className={cx(styles, "dashboard-step-number")}>02</span><div><strong>Make it yours</strong><span>Highlight the skills and achievements that matter most.</span></div></div>
          <div className={cx(styles, "dashboard-step")}><span className={cx(styles, "dashboard-step-number")}>03</span><div><strong>Review and download</strong><span>Polish the details, then get your resume ready to share.</span></div></div>
        </div>
      </div>
      <Link className={cx(styles, "dashboard-tip-card")} to="/dashboard/faq">
        <span className={cx(styles, "dashboard-tip-icon")}><FaQuestionCircle /></span>
        <span className={cx(styles, "dashboard-section-kicker")}>HERE WHEN YOU NEED US</span>
        <strong>Good resumes start with good questions.</strong>
        <span>Visit the help center for tips and answers while you build.</span>
        <em>Explore the FAQ <FaArrowRight /></em>
      </Link>
    </section>
  </div>
);

export default Dashboard;




