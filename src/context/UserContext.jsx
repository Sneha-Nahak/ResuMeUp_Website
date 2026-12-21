import { createContext, useCallback, useEffect, useRef, useState } from "react";
import axios from "axios";

const AUTH_REQUEST_TIMEOUT_MS = 15000;
const SESSION_DURATION_MS = 6 * 60 * 60 * 1000;
const SESSION_EXPIRY_KEY = "sessionExpiresAt";

export const UserContext = createContext();

export const UserProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const expirationTimerRef = useRef(null);

  const clearExpirationTimer = useCallback(() => {
    if (expirationTimerRef.current !== null) {
      window.clearTimeout(expirationTimerRef.current);
      expirationTimerRef.current = null;
    }
  }, []);

  const logout = useCallback(() => {
    clearExpirationTimer();
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    localStorage.removeItem(SESSION_EXPIRY_KEY);
    delete axios.defaults.headers.common["Authorization"];
    setUser(null);
  }, [clearExpirationTimer]);

  const scheduleLogout = useCallback((expiresAt) => {
    clearExpirationTimer();
    const remainingTime = expiresAt - Date.now();

    if (remainingTime <= 0) {
      logout();
      return;
    }

    expirationTimerRef.current = window.setTimeout(logout, remainingTime);
  }, [clearExpirationTimer, logout]);

  const saveSession = useCallback((userData) => {
    const expiresAt = Date.now() + SESSION_DURATION_MS;
    localStorage.setItem(SESSION_EXPIRY_KEY, String(expiresAt));
    localStorage.setItem("token", userData.token);
    localStorage.setItem("user", JSON.stringify(userData));
    axios.defaults.headers.common["Authorization"] = `Bearer ${userData.token}`;
    setUser(userData);
    scheduleLogout(expiresAt);
  }, [scheduleLogout]);

  useEffect(() => {
    const token = localStorage.getItem("token");
    const userData = localStorage.getItem("user");
    const expiresAt = Number(localStorage.getItem(SESSION_EXPIRY_KEY));

    if (!token || !userData || !Number.isFinite(expiresAt) || expiresAt <= Date.now()) {
      logout();
      setLoading(false);
      return clearExpirationTimer;
    }

    try {
      const parsedUser = JSON.parse(userData);
      axios.defaults.headers.common["Authorization"] = `Bearer ${token}`;
      setUser(parsedUser);
      scheduleLogout(expiresAt);
    } catch {
      logout();
    } finally {
      setLoading(false);
    }

    return clearExpirationTimer;
  }, [clearExpirationTimer, logout, scheduleLogout]);

  useEffect(() => {
    const checkSessionExpiry = () => {
      const token = localStorage.getItem("token");
      if (!token) return;

      const expiresAt = Number(localStorage.getItem(SESSION_EXPIRY_KEY));
      if (!Number.isFinite(expiresAt) || expiresAt <= Date.now()) logout();
    };

    const checkWhenVisible = () => {
      if (document.visibilityState === "visible") checkSessionExpiry();
    };

    window.addEventListener("focus", checkSessionExpiry);
    document.addEventListener("visibilitychange", checkWhenVisible);

    return () => {
      window.removeEventListener("focus", checkSessionExpiry);
      document.removeEventListener("visibilitychange", checkWhenVisible);
    };
  }, [logout]);

  useEffect(() => {
    const syncSessionAcrossTabs = (event) => {
      if (event.key !== "token" && event.key !== SESSION_EXPIRY_KEY && event.key !== null) return;

      const token = localStorage.getItem("token");
      const userData = localStorage.getItem("user");
      const expiresAt = Number(localStorage.getItem(SESSION_EXPIRY_KEY));

      if (!token || !userData || !Number.isFinite(expiresAt) || expiresAt <= Date.now()) {
        logout();
        return;
      }

      try {
        const parsedUser = JSON.parse(userData);
        axios.defaults.headers.common["Authorization"] = `Bearer ${token}`;
        setUser(parsedUser);
        scheduleLogout(expiresAt);
      } catch {
        logout();
      }
    };

    window.addEventListener("storage", syncSessionAcrossTabs);
    return () => window.removeEventListener("storage", syncSessionAcrossTabs);
  }, [logout, scheduleLogout]);

  const login = async (email, password) => {
    const res = await axios.post("https://resume-up-backend-1.onrender.com/api/users/login", { email, password }, { timeout: AUTH_REQUEST_TIMEOUT_MS });
    saveSession(res.data);
  };

  const register = async (name, email, password) => {
    const res = await axios.post("https://resume-up-backend-1.onrender.com/api/users/register", { name, email, password }, { timeout: AUTH_REQUEST_TIMEOUT_MS });
    saveSession(res.data);
  };

  return (
    <UserContext.Provider value={{ user, login, register, logout, loading }}>
      {children}
    </UserContext.Provider>
  );
};
