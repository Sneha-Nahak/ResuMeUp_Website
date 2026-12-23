import { useCallback, useEffect, useRef, useState } from "react";
import { Routes, Route, useLocation, Navigate } from "react-router-dom";
import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import Navbar from "./components/Navbar.jsx";
import ProtectedRoute from "./components/ProtectedRoute";
import Footer from "./components/Footer";
import { TextFieldStyles } from "./components/TextField";

// New Component Imports
import Templates from "./pages/Templates";
import CareerTips from "./pages/CareerTips";
import Blog from "./pages/Blog";
import FAQ from "./pages/FAQ";
import ContactUs from "./pages/ContactUs";
import PrivacyAndPolicy from "./pages/PrivacyAndPolicy.jsx";
import TermsOfService from "./pages/TermsOfService";

function App() {
  const location = useLocation();
  const initialPath = useRef(location.pathname);
  const [fontsReady, setFontsReady] = useState(false);
  const [homeReady, setHomeReady] = useState(initialPath.current !== "/");
  const handleHomeReady = useCallback(() => setHomeReady(true), []);
  const isDashboardRoute =
    location.pathname === "/builder" || location.pathname === "/dashboard" || location.pathname.startsWith("/dashboard/");

  useEffect(() => {
    let cancelled = false;
    let firstFrame = 0;
    let secondFrame = 0;

    const waitForFonts = async () => {
      try {
        await document.fonts?.ready;
      } catch {
        // Continue with the fallback font if the web font cannot load.
      }

      if (cancelled) return;

      firstFrame = window.requestAnimationFrame(() => {
        secondFrame = window.requestAnimationFrame(() => {
          if (!cancelled) setFontsReady(true);
        });
      });
    };

    waitForFonts();

    return () => {
      cancelled = true;
      window.cancelAnimationFrame(firstFrame);
      window.cancelAnimationFrame(secondFrame);
    };
  }, []);

  useEffect(() => {
    if (location.pathname !== "/") setHomeReady(true);
  }, [location.pathname]);

  useEffect(() => {
    if (initialPath.current !== "/") return undefined;

    const fallbackTimer = window.setTimeout(() => setHomeReady(true), 10000);
    return () => window.clearTimeout(fallbackTimer);
  }, []);

  useEffect(() => {
    if (!fontsReady || !homeReady) return undefined;

    const loader = document.getElementById("initial-loader");
    if (!loader) return undefined;

    loader.classList.add("initial-loader-hidden");
    const removeTimer = window.setTimeout(() => loader.remove(), 300);
    return () => window.clearTimeout(removeTimer);
  }, [fontsReady, homeReady]);

  useEffect(() => {
    // Supports both Vite (VITE_*) and Create React App (REACT_APP_*) setups safely
    const apiUrl =
      (typeof import.meta !== "undefined" && import.meta.env?.VITE_API_URL) ||
      (typeof process !== "undefined" && process.env?.REACT_APP_API_URL);

    if (!apiUrl) return;

    const controller = new AbortController();

    fetch(apiUrl + "/api/health", {
      method: "GET",
      signal: controller.signal,
    }).catch(() => {
      // Silently ignore errors so a waking server never triggers console/UI noise
    });

    return () => controller.abort();
  }, []);

  return (
    <div className="app-layout">
      <TextFieldStyles />
      {!isDashboardRoute && <Navbar />}

      <div className="app-layout__content">
        <Routes>
          <Route path="/" element={<Home onReady={handleHomeReady} />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* Protected Routes */}
          <Route
            path="/dashboard/*"
            element={
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/builder"
            element={
              <ProtectedRoute>
                <Navigate to="/dashboard/builder" replace />
              </ProtectedRoute>
            }
          />

          {/* Public Routes */}
          <Route path="/templates" element={<Templates />} />
          <Route path="/career-tips" element={<CareerTips />} />
          <Route path="/blog" element={<Blog />} />
          <Route path="/faq" element={<FAQ />} />
          <Route path="/contact-us" element={<ContactUs />} />
          <Route path="/privacy-&-policy" element={<PrivacyAndPolicy />} />
          <Route path="/terms-of-service" element={<TermsOfService />} />
        </Routes>
      </div>

      {!isDashboardRoute && <Footer />}
    </div>
  );
}

export default App;


