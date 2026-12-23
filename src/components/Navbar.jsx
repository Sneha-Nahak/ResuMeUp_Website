import { Link, NavLink, useNavigate, useLocation } from "react-router-dom";
import { useContext, useState } from "react";
import { FaBars, FaChevronDown, FaTimes } from "react-icons/fa";
import styles from "../styles/navbar.module.css";
import { cx } from "../utils/classNames";
import { UserContext } from "../context/UserContext";
import LogoutConfirmation from "./LogoutConfirmation.jsx";

const Navbar = () => {
  const { user, logout } = useContext(UserContext);
  const [menuOpen, setMenuOpen] = useState(false);
  const [logoutDialogOpen, setLogoutDialogOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const isDashboard = location.pathname === "/dashboard";
  const resourcePaths = ["/templates", "/career-tips", "/blog"];
  const isResourcesPage = resourcePaths.some((path) =>
    location.pathname === path || location.pathname.startsWith(path + "/")
  );
  const navbarClass = `navbar ${isDashboard ? "navbar-dashboard" : ""}`;

  const handleLogout = () => {
    setLogoutDialogOpen(false);
    logout();
    navigate("/login");
  };

  const toggleMenu = () => setMenuOpen(!menuOpen);
  const closeMenu = () => setMenuOpen(false);

  return (
    <nav className={cx(styles, navbarClass)}>
      <div className={cx(styles, "navbar-inner")}>
      <div className={cx(styles, "navbar-logo")}>
        <Link to="/" onClick={closeMenu}>ResuMeUp</Link>
      </div>

      <div className={cx(styles, "menu-icon")} onClick={toggleMenu}>
        {menuOpen ? <FaTimes /> : <FaBars />}
      </div>

      <ul className={cx(styles, `navbar-links ${menuOpen ? "active" : ""}`)}>
        {user ? (
          <>
            {/* Logged In Links */}
            <li className={cx(styles, "mobile-menu-divider")}>
              <NavLink to="/" end onClick={closeMenu}>Home</NavLink>
            </li>

          {/* Resources Dropdown (Desktop Only) */}
            <li className={cx(styles, "navbar-dropdown-container desktop-only")}>
              <a href="#" className={cx(styles, "dropdown-toggle" + (isResourcesPage ? " active" : ""))} aria-haspopup="true" onClick={(e) => e.preventDefault()}>
                Resources
                <FaChevronDown className={cx(styles, "dropdown-chevron")} aria-hidden="true" />
              </a>
              <ul className={cx(styles, "dropdown-menu")}>
                <li>
                  <NavLink to="/templates" onClick={closeMenu} className={cx(styles, "dropdown-item")}>Templates</NavLink>
                </li>
                <li>
                  <NavLink to="/career-tips" onClick={closeMenu} className={cx(styles, "dropdown-item")}>Career Tips</NavLink>
                </li>
                <li>
                  <NavLink to="/blog" onClick={closeMenu} className={cx(styles, "dropdown-item")}>Blog</NavLink>
                </li>
              </ul>
            </li>

            <li className={cx(styles, "mobile-only")}>
              <NavLink to="/templates" onClick={closeMenu}>Templates</NavLink>
            </li>
            <li className={cx(styles, "mobile-only")}>
              <NavLink to="/career-tips" onClick={closeMenu}>Career Tips</NavLink>
            </li>
            <li className={cx(styles, "mobile-only")}>
              <NavLink to="/blog" onClick={closeMenu}>Blog</NavLink>
            </li>
            <li className={cx(styles, "mobile-menu-divider")}><NavLink to="/dashboard/contact" onClick={closeMenu}>Contact</NavLink></li>
            <li>
              <button className={cx(styles, "logout-btn")} onClick={() => { closeMenu(); setLogoutDialogOpen(true); }}>
                Logout
              </button>
            </li>
          </>
        ) : (
          <>
            {/* Logged Out Links */}
            <li>
              <NavLink to="/" end onClick={closeMenu}>Home</NavLink>
            </li>
            
            {/* Resources Dropdown (Desktop Only) */}
            <li className={cx(styles, "navbar-dropdown-container desktop-only")}>
              <a href="#" className={cx(styles, "dropdown-toggle" + (isResourcesPage ? " active" : ""))} aria-haspopup="true" onClick={(e) => e.preventDefault()}>
                Resources
                <FaChevronDown className={cx(styles, "dropdown-chevron")} aria-hidden="true" />
              </a>
              <ul className={cx(styles, "dropdown-menu")}>
                <li>
                  <NavLink to="/templates" onClick={closeMenu} className={cx(styles, "dropdown-item")}>Templates</NavLink>
                </li>
                <li>
                  <NavLink to="/career-tips" onClick={closeMenu} className={cx(styles, "dropdown-item")}>Career Tips</NavLink>
                </li>
                <li>
                  <NavLink to="/blog" onClick={closeMenu} className={cx(styles, "dropdown-item")}>Blog</NavLink>
                </li>
              </ul>
            </li>
            
            {/* Direct Links for Mobile Menu (Mobile Only) */}
            <li className={cx(styles, "mobile-only")}>
                <NavLink to="/templates" onClick={closeMenu}>Templates</NavLink>
            </li>
            <li className={cx(styles, "mobile-only")}>
                <NavLink to="/career-tips" onClick={closeMenu}>Career Tips</NavLink>
            </li>
            <li className={cx(styles, "mobile-only")}>
                <NavLink to="/blog" onClick={closeMenu}>Blog</NavLink>
            </li>
            <li className={cx(styles, "mobile-menu-divider")}><NavLink to="/contact-us" onClick={closeMenu}>Contact</NavLink></li>

            <li>
              <NavLink to="/login" onClick={closeMenu}>Login</NavLink>
            </li>
            <li>
              <NavLink to="/register" onClick={closeMenu} className={cx(styles, "register-btn")}>Register</NavLink>
            </li>
          </>
        )}
      </ul>
      </div>
      {logoutDialogOpen && (
        <LogoutConfirmation
          onCancel={() => setLogoutDialogOpen(false)}
          onConfirm={handleLogout}
        />
      )}
    </nav>
  );
};

export default Navbar;


