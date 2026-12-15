import { useContext, useRef, useCallback, useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { ResumeContext } from "../context/ResumeContext";
import { useReactToPrint } from "react-to-print";
import MonthYearPicker from "../components/MonthYearPicker";
import "../styles/resume.css";

const BACKEND_SAVE_URL = import.meta.env.VITE_BACKEND_API_URL;
const BACKEND_RESUME_URL = BACKEND_SAVE_URL
  ? `${BACKEND_SAVE_URL.replace(/\/(?:save|fetch|autosave)\/?$/, "").replace(/\/+$/, "")}/`
  : "";
const BACKEND_FETCH_URL = BACKEND_RESUME_URL;
const AUTOSAVE_DEBOUNCE_MS = 6500;
const PROTECTED_RESUME_FIELDS = new Set(["_id", "user", "createdAt", "updatedAt"]);

const stripProtectedResumeFields = (value) => {
  if (Array.isArray(value)) return value.map(stripProtectedResumeFields);
  if (!value || typeof value !== "object") return value;

  return Object.fromEntries(
    Object.entries(value)
      .filter(([field]) => !PROTECTED_RESUME_FIELDS.has(field))
      .map(([field, nestedValue]) => [field, stripProtectedResumeFields(nestedValue)])
  );
};

const getChangedResumeFields = (resumeData, savedSnapshot) => {
  let savedData = {};
  try {
    savedData = savedSnapshot ? JSON.parse(savedSnapshot) : {};
  } catch {
    savedData = {};
  }

  return Object.fromEntries(
    Object.entries(resumeData)
      .filter(([field]) => !PROTECTED_RESUME_FIELDS.has(field))
      .map(([field, value]) => [field, stripProtectedResumeFields(value)])
      .filter(([field, value]) => JSON.stringify(value) !== JSON.stringify(stripProtectedResumeFields(savedData[field])))
  );
};

const getRetryAfterMs = (response) => {
  const retryAfter = response.headers.get("Retry-After");
  if (!retryAfter) return 0;

  const seconds = Number(retryAfter);
  if (Number.isFinite(seconds)) return Math.max(0, seconds * 1000);

  const retryAt = Date.parse(retryAfter);
  return Number.isNaN(retryAt) ? 0 : Math.max(0, retryAt - Date.now());
};

const getSavedTimestamp = (updatedAt) => {
  const timestamp = Date.parse(updatedAt || "");
  return Number.isNaN(timestamp) ? Date.now() : timestamp;
};

// Share a pending request across StrictMode effect replays and briefly cache an expected empty-resume response.
const resumeFetchCache = new Map();
const RESUME_MISSING_CACHE_TTL_MS = 60_000;

const RESUME_STEPS = [
  { label: "Contact" },
  { label: "Education" },
  { label: "Experience" },
  { label: "Skills" },
  { label: "Projects" },
  { label: "Review" },
];

const EMPTY_PERSONAL_INFO = {
  name: "",
  email: "",
  phone: "",
  address: "",
  summary: "",
  linkedinLink: "",
  githubLink: "",
};

const RESUME_FIELD_LABELS = {
  school: "school or college",
  degree: "degree",
  startYear: "start date",
  endYear: "end date",
  startMonthYear: "start month/year",
  endMonthYear: "end month/year",
  company: "company",
  position: "position",
  description: "description",
  title: "project title",
};

const hasValue = (value) => typeof value === "boolean"
  ? value
  : String(value ?? "").trim().length > 0;

const EXPERIENCE_MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

const formatMonthYear = (value) => {
  const match = /^(\d{4})-(0[1-9]|1[0-2])$/.exec(value || "");
  return match
    ? `${EXPERIENCE_MONTHS[Number(match[2]) - 1]?.slice(0, 3) || ""} ${match[1]}`.trim()
    : "";
};

const buildExperienceDuration = ({ startMonthYear, endMonthYear, currentlyWorking }) => {
  const start = formatMonthYear(startMonthYear);
  const end = currentlyWorking ? "Present" : formatMonthYear(endMonthYear);
  return start && end ? `${start} - ${end}` : "";
};

const parseExperienceDuration = (duration = "") => {
  const text = String(duration);
  const dates = [...text.matchAll(/\b(\d{4})-(0[1-9]|1[0-2])(?:-\d{2})?\b/g)]
    .map((match) => `${match[1]}-${match[2]}`);

  if (!dates.length) {
    for (const match of text.matchAll(/\b([a-z]{3,9})\s+(\d{4})\b/gi)) {
      const monthIndex = EXPERIENCE_MONTHS.findIndex((month) =>
        month.toLowerCase().startsWith(match[1].slice(0, 3).toLowerCase())
      );
      if (monthIndex >= 0) {
        dates.push(`${match[2]}-${String(monthIndex + 1).padStart(2, "0")}`);
      }
    }
  }

  return {
    startMonthYear: dates[0] || "",
    endMonthYear: dates[1] || "",
    currentlyWorking: /\b(present|current|currently|now)\b/i.test(text),
  };
};

const normalizeExperienceEntry = (entry) => {
  const parsedDates = parseExperienceDuration(entry.duration);
  const normalized = {
    ...entry,
    startMonthYear: entry.startMonthYear || parsedDates.startMonthYear,
    endMonthYear: entry.endMonthYear || parsedDates.endMonthYear,
    currentlyWorking: typeof entry.currentlyWorking === "boolean"
      ? entry.currentlyWorking
      : parsedDates.currentlyWorking,
  };
  return {
    ...normalized,
    duration: buildExperienceDuration(normalized) || entry.duration || "",
  };
};

const normalizeResumeData = (data = {}) => ({
  personalInfo: { ...EMPTY_PERSONAL_INFO, ...(data.personalInfo || {}) },
  education: Array.isArray(data.education)
    ? data.education.map((entry) => ({
        ...entry,
        startYear: entry.startYear || "",
        endYear: entry.endYear || entry.year || "",
      }))
    : [],
  experience: Array.isArray(data.experience)
    ? data.experience.map(normalizeExperienceEntry)
    : [],
  projects: Array.isArray(data.projects) ? data.projects : [],
  skills: Array.isArray(data.skills) ? data.skills : [],
});

const hasAnyFieldValue = (entry, fields) => fields.some((field) => hasValue(entry?.[field]));

const getPersistableResumeData = (data) => ({
  personalInfo: stripProtectedResumeFields(data.personalInfo || EMPTY_PERSONAL_INFO),
  education: (data.education || [])
    .filter((entry) => hasAnyFieldValue(entry, ["school", "degree", "startYear", "endYear", "year"]))
    .map(stripProtectedResumeFields),
  experience: (data.experience || [])
    .filter((entry) => hasAnyFieldValue(entry, [
      "company", "position", "duration", "startMonthYear", "endMonthYear", "currentlyWorking", "description",
    ]))
    .map(stripProtectedResumeFields),
  projects: (data.projects || [])
    .filter((entry) => hasAnyFieldValue(entry, ["title", "description", "githubLink", "liveLink", "otherLink"]))
    .map(stripProtectedResumeFields),
  skills: (data.skills || []).filter(hasValue),
});

const EMPTY_RESUME_SNAPSHOT = JSON.stringify(getPersistableResumeData({
  personalInfo: EMPTY_PERSONAL_INFO,
  education: [{ school: "", degree: "", startYear: "", endYear: "" }],
  experience: [{ company: "", position: "", duration: "", description: "" }],
  projects: [{ title: "", description: "", githubLink: "", liveLink: "", otherLink: "" }],
  skills: [""],
}));

const validateResumeStep = (step, data) => {
  if (step === 0) {
    const errors = [];
    const name = hasValue(data.personalInfo.name);
    const email = String(data.personalInfo.email || "").trim();
    const phone = hasValue(data.personalInfo.phone);

    if (!name) errors.push("Enter your full name.");
    if (!email && !phone) errors.push("Enter an email address or phone number.");
    else if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      errors.push("Enter a valid email address or clear it and use your phone number.");
    }
    return errors;
  }

  const specs = {
    1: { key: "education", label: "Education", fields: ["school", "degree", "startYear", "endYear"] },
    2: { key: "experience", label: "Experience", fields: ["company", "position", "startMonthYear", "description"] },
    4: { key: "projects", label: "Project", fields: ["title", "description"] },
  };
  const spec = specs[step];
  if (!spec) return [];

  return data[spec.key].flatMap((entry, index) => {
    if (!Object.values(entry).some(hasValue)) return [];
    const missing = spec.fields.filter((field) => !hasValue(entry[field]));
    if (step === 2 && !entry.currentlyWorking && !hasValue(entry.endMonthYear)) {
      missing.push("endMonthYear");
    }
    return missing.length
      ? [spec.label + " " + (index + 1) + ": complete " + missing.map((field) => RESUME_FIELD_LABELS[field] || field).join(", ") + "."]
      : [];
  });
};

const stepHasContent = (step, data) => {
  const keys = { 1: "education", 2: "experience", 3: "skills", 4: "projects" };
  const entries = data[keys[step]] || [];
  return entries.some((entry) =>
    typeof entry === "string"
      ? hasValue(entry)
      : Object.values(entry).some(hasValue)
  );
};

const isResumeStepComplete = (step, data, skippedSteps) => {
  if (step === RESUME_STEPS.length - 1) {
    return RESUME_STEPS.slice(0, -1).every((_, index) =>
      isResumeStepComplete(index, data, skippedSteps)
    );
  }
  if (validateResumeStep(step, data).length) return false;
  return step === 0 || stepHasContent(step, data) || skippedSteps.has(step);
};

const ResumeBuilder = ({ registerNavigationGuard }) => {
  const {
    personalInfo,
    setPersonalInfo,
    education,
    setEducation,
    addEducation,
    removeEducation,
    experience,
    setExperience,
    addExperience,
    removeExperience,
    projects,
    setProjects,
    addProject,
    removeProject,
    skills,
    setSkills,
    addSkill,
    removeSkill,
  } = useContext(ResumeContext);

  const resumeRef = useRef(null);
  const [hasPreviousData, setHasPreviousData] = useState(false);
  const [resumeLoadState, setResumeLoadState] = useState("loading");
  const [saveStatus, setSaveStatus] = useState("loading");
  const [lastSavedAt, setLastSavedAt] = useState(null);
  const [retryAfterUntil, setRetryAfterUntil] = useState(0);
  const [activeStep, setActiveStep] = useState(0);
  const [maxUnlockedStep, setMaxUnlockedStep] = useState(0);
  const [skippedSteps, setSkippedSteps] = useState(() => new Set());
  const [stepErrors, setStepErrors] = useState([]);
  const [unsavedPromptOpen, setUnsavedPromptOpen] = useState(false);
  const [autosaveRetry, setAutosaveRetry] = useState(0);
  const resumeSaveInFlightRef = useRef(false);
  const pendingAutosaveRef = useRef(false);
  const retryAfterRef = useRef(0);
  const lastSavedSnapshotRef = useRef(EMPTY_RESUME_SNAPSHOT);
  const pendingNavigationRef = useRef(null);
  const resumeData = { personalInfo, education, experience, projects, skills };
  const resumeSnapshot = JSON.stringify(getPersistableResumeData(resumeData));
  const resumeDataRef = useRef(resumeData);
  const resumeSnapshotRef = useRef(resumeSnapshot);
  const isResumeDirty = resumeLoadState !== "loading" && resumeSnapshot !== lastSavedSnapshotRef.current;
  const isResumeDirtyRef = useRef(isResumeDirty);
  resumeDataRef.current = resumeData;
  resumeSnapshotRef.current = resumeSnapshot;
  isResumeDirtyRef.current = isResumeDirty;

  const fetchResumeData = useCallback(async () => {
    const token = localStorage.getItem("token");

    if (!token) {
      setResumeLoadState("unavailable");
      setSaveStatus("unavailable");
      return;
    }

    if (!BACKEND_FETCH_URL) {
      console.error("Backend FETCH URL is not defined.");
      setResumeLoadState("unavailable");
      setSaveStatus("unavailable");
      return;
    }

    const cachedEntry = resumeFetchCache.get(token);
    const now = Date.now();

    if (cachedEntry?.status === "found") {
      setHasPreviousData(true);
      lastSavedSnapshotRef.current = cachedEntry.snapshot || resumeSnapshotRef.current;
      if (cachedEntry.updatedAt) setLastSavedAt(getSavedTimestamp(cachedEntry.updatedAt));
      setResumeLoadState("ready");
      setSaveStatus("saved");
      return;
    }

    if (
      cachedEntry?.status === "missing" &&
      now - cachedEntry.checkedAt < RESUME_MISSING_CACHE_TTL_MS
    ) {
      setHasPreviousData(false);
      lastSavedSnapshotRef.current = EMPTY_RESUME_SNAPSHOT;
      setResumeLoadState("ready");
      setSaveStatus("ready");
      return;
    }

    const entry = cachedEntry?.status === "pending"
      ? cachedEntry
      : { status: "pending", checkedAt: now, noticeShown: false, promise: null };

    if (entry !== cachedEntry) {
      resumeFetchCache.set(token, entry);
      entry.promise = (async () => {
        try {
          const response = await fetch(BACKEND_FETCH_URL, {
            method: "GET",
            headers: {
              "Content-Type": "application/json",
              Authorization: "Bearer " + token,
            },
          });

          if (response.status === 404) {
            return { status: "missing" };
          }

          if (!response.ok) {
            console.error(
              "Failed to fetch resume data:",
              response.status,
              response.statusText
            );
            return { status: "error" };
          }

          const data = await response.json();
          return data?.resumeData
            ? { status: "found", resumeData: data.resumeData }
            : { status: "missing" };
        } catch (error) {
          console.error("Error connecting to backend for fetch:", error);
          return { status: "error" };
        }
      })().then((result) => {
        if (resumeFetchCache.get(token) === entry) {
          if (result.status === "error") {
            resumeFetchCache.delete(token);
          } else {
            entry.status = result.status;
            entry.checkedAt = Date.now();
            if (result.status === "found") {
              entry.snapshot = JSON.stringify(
                getPersistableResumeData(normalizeResumeData(result.resumeData))
              );
              entry.updatedAt = result.resumeData.updatedAt;
            }
            entry.promise = null;
          }
        }
        return result;
      });
    }

    const result = await entry.promise;
    const currentEntry = resumeFetchCache.get(token);

    // A successful save can finish while this read is still in flight.
    if (currentEntry !== entry && currentEntry?.status === "found") {
      setHasPreviousData(true);
      lastSavedSnapshotRef.current = currentEntry.snapshot || resumeSnapshotRef.current;
      if (currentEntry.updatedAt) setLastSavedAt(getSavedTimestamp(currentEntry.updatedAt));
      setResumeLoadState("ready");
      setSaveStatus("saved");
      return;
    }

    if (result.status === "found") {
      const fetchedData = normalizeResumeData(result.resumeData);
      setPersonalInfo(fetchedData.personalInfo);
      setEducation(fetchedData.education);
      setExperience(fetchedData.experience);
      setProjects(fetchedData.projects);
      setSkills(fetchedData.skills);
      lastSavedSnapshotRef.current = JSON.stringify(getPersistableResumeData(fetchedData));
      setHasPreviousData(true);
      setResumeLoadState("ready");
      setSaveStatus("saved");
      setLastSavedAt(getSavedTimestamp(result.resumeData.updatedAt));
      console.log("Resume data loaded successfully!");
    } else if (result.status === "missing") {
      setHasPreviousData(false);
      lastSavedSnapshotRef.current = EMPTY_RESUME_SNAPSHOT;
      setResumeLoadState("ready");
      setSaveStatus("ready");
      if (!entry.noticeShown) {
        entry.noticeShown = true;
        console.info("No previous resume data found for this user.");
      }
    } else {
      setResumeLoadState("error");
      setSaveStatus("error");
    }
  }, [setPersonalInfo, setEducation, setExperience, setProjects, setSkills]);

  useEffect(() => {
    fetchResumeData();
  }, [fetchResumeData]);

  const saveToBackend = useCallback(
    async (dataToSave = resumeDataRef.current) => {
      if (!BACKEND_SAVE_URL) {
        console.error("Backend URL is not defined in the environment variables.");
        setSaveStatus("unavailable");
        return false;
      }

      const token = localStorage.getItem("token");

      if (!token) {
        console.error("Cannot save resume without an authentication token.");
        setSaveStatus("error");
        return false;
      }

      if (Date.now() < retryAfterRef.current) {
        setSaveStatus("error");
        return false;
      }

      if (resumeSaveInFlightRef.current) {
        pendingAutosaveRef.current = true;
        return null;
      }

      const snapshot = JSON.stringify(getPersistableResumeData(dataToSave));
      const method = hasPreviousData ? "PUT" : "POST";
      resumeSaveInFlightRef.current = true;
      setSaveStatus("saving");

      try {
        const response = await fetch(BACKEND_SAVE_URL, {
          method,
          headers: {
            "Content-Type": "application/json",
            Authorization: "Bearer " + token,
          },
          body: JSON.stringify(dataToSave),
        });
        const responseData = await response.json().catch(() => ({}));

        if (!response.ok) {
          if (response.status === 429) {
            const retryAt = Date.now() + getRetryAfterMs(response);
            retryAfterRef.current = Math.max(retryAfterRef.current, retryAt);
            setRetryAfterUntil(retryAfterRef.current);
            pendingAutosaveRef.current = true;
          }
          console.error(
            "Failed to save resume data:",
            response.status,
            response.statusText
          );
          setSaveStatus("error");
          return false;
        }

        resumeFetchCache.set(token, {
          status: "found",
          checkedAt: Date.now(),
          snapshot,
          updatedAt: responseData.updatedAt,
        });
        setHasPreviousData(true);
        lastSavedSnapshotRef.current = snapshot;
        setLastSavedAt(getSavedTimestamp(responseData.updatedAt));
        retryAfterRef.current = 0;
        setRetryAfterUntil(0);
        setSaveStatus(resumeSnapshotRef.current === snapshot ? "saved" : "unsaved");
        return true;
      } catch (error) {
        console.error("Error connecting to backend:", error);
        setSaveStatus("error");
        return false;
      } finally {
        resumeSaveInFlightRef.current = false;
        if (pendingAutosaveRef.current || resumeSnapshotRef.current !== snapshot) {
          pendingAutosaveRef.current = false;
          setAutosaveRetry((retry) => retry + 1);
        }
      }
    },
    [hasPreviousData]
  );

  const saveAutosave = useCallback(async (dataToSave = resumeDataRef.current) => {
    const token = localStorage.getItem("token");
    if (!BACKEND_RESUME_URL || !token) {
      console.error("Cannot auto-save resume without an API URL and authentication token.");
      setSaveStatus("error");
      return false;
    }

    if (resumeSaveInFlightRef.current) {
      pendingAutosaveRef.current = true;
      return null;
    }

    const persistableData = getPersistableResumeData(dataToSave);
    const snapshot = JSON.stringify(persistableData);
    const updates = getChangedResumeFields(persistableData, lastSavedSnapshotRef.current);
    if (Object.keys(updates).length === 0) return true;

    resumeSaveInFlightRef.current = true;
    setSaveStatus("saving");

    try {
      const response = await fetch(BACKEND_RESUME_URL, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: "Bearer " + token,
        },
        body: JSON.stringify(updates),
      });
      const responseData = await response.json().catch(() => ({}));

      if (response.status === 429) {
        const retryAt = Date.now() + getRetryAfterMs(response);
        retryAfterRef.current = Math.max(retryAfterRef.current, retryAt);
        setRetryAfterUntil(retryAfterRef.current);
        pendingAutosaveRef.current = true;
      }

      if (!response.ok || responseData.message !== "Auto-saved") {
        console.error("Failed to auto-save resume data:", response.status, responseData.message);
        setSaveStatus("error");
        return false;
      }

      resumeFetchCache.set(token, {
        status: "found",
        checkedAt: Date.now(),
        snapshot,
        updatedAt: responseData.updatedAt,
      });
      setHasPreviousData(true);
      lastSavedSnapshotRef.current = snapshot;
      setLastSavedAt(getSavedTimestamp(responseData.updatedAt));
      retryAfterRef.current = 0;
      setRetryAfterUntil(0);
      setSaveStatus(resumeSnapshotRef.current === snapshot ? "saved" : "unsaved");
      return true;
    } catch (error) {
      console.error("Error connecting to backend for auto-save:", error);
      setSaveStatus("error");
      return false;
    } finally {
      resumeSaveInFlightRef.current = false;
      if (pendingAutosaveRef.current || resumeSnapshotRef.current !== snapshot) {
        pendingAutosaveRef.current = false;
        setAutosaveRetry((retry) => retry + 1);
      }
    }
  }, []);

  const finishPendingNavigation = useCallback(() => {
    const action = pendingNavigationRef.current;
    pendingNavigationRef.current = null;
    setUnsavedPromptOpen(false);
    action?.();
  }, []);

  const requestGuardedNavigation = useCallback((action) => {
    if (!isResumeDirtyRef.current) {
      action();
      return false;
    }

    pendingNavigationRef.current = action;
    setUnsavedPromptOpen(true);
    return true;
  }, []);

  const dismissUnsavedPrompt = () => {
    pendingNavigationRef.current = null;
    setUnsavedPromptOpen(false);
  };

  const leaveWithoutSaving = () => finishPendingNavigation();

  const saveBeforeNavigation = async () => {
    if (resumeSaveInFlightRef.current) return;
    await saveToBackend(resumeDataRef.current);
  };

  useEffect(() => {
    if (!registerNavigationGuard) return undefined;
    return registerNavigationGuard({
      isDirty: () => isResumeDirtyRef.current,
      request: requestGuardedNavigation,
    });
  }, [registerNavigationGuard, requestGuardedNavigation]);

  useEffect(() => {
    if (unsavedPromptOpen && !isResumeDirty) finishPendingNavigation();
  }, [unsavedPromptOpen, isResumeDirty, saveStatus, finishPendingNavigation]);

  useEffect(() => {
    const warnBeforeLeaving = (event) => {
      if (!isResumeDirtyRef.current) return;
      event.preventDefault();
      event.returnValue = "";
    };

    window.addEventListener("beforeunload", warnBeforeLeaving);
    return () => window.removeEventListener("beforeunload", warnBeforeLeaving);
  }, []);

  const triggerPrint = useReactToPrint({
    contentRef: resumeRef,
    documentTitle: "My_Resume",
    pageStyle:
      "@page { size: A4; margin: 10mm; } @media print { body { -webkit-print-color-adjust: exact; } }",
  });

  const handleSaveAndPrint = async () => {
    const saveSuccess = await saveToBackend();

    if (saveSuccess && triggerPrint) {
      triggerPrint();
    }
  };

  const handleContinue = () => {
    const data = resumeDataRef.current;
    const errors = validateResumeStep(activeStep, data);
    setStepErrors(errors);
    if (errors.length) return;
    const nextStep = Math.min(activeStep + 1, RESUME_STEPS.length - 1);
    requestGuardedNavigation(() => {
      if (
        activeStep > 0 &&
        activeStep < RESUME_STEPS.length - 1 &&
        !stepHasContent(activeStep, data)
      ) {
        setSkippedSteps((steps) => new Set(steps).add(activeStep));
      }
      setMaxUnlockedStep((step) => Math.max(step, nextStep));
      setActiveStep(nextStep);
      setStepErrors([]);
    });
  };

  const handleSelectStep = (step) => {
    const isComplete = isResumeStepComplete(step, resumeDataRef.current, skippedSteps);
    if ((step > maxUnlockedStep && !isComplete) || step === activeStep) return;
    requestGuardedNavigation(() => {
      setMaxUnlockedStep((unlocked) => Math.max(unlocked, step));
      setActiveStep(step);
      setStepErrors([]);
    });
  };

  const handleBack = () => {
    const previousStep = Math.max(activeStep - 1, 0);
    requestGuardedNavigation(() => {
      setActiveStep(previousStep);
      setStepErrors([]);
    });
  };

  const handleRetrySave = () => {
    saveToBackend(resumeDataRef.current);
  };

  const lastSavedLabel = lastSavedAt
    ? new Date(lastSavedAt).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })
    : "";
  const saveStatusMessage = resumeLoadState === "error"
    ? "Could not load the saved resume. Autosave is paused."
    : saveStatus === "loading"
      ? "Loading saved resume..."
      : saveStatus === "unavailable"
        ? "Autosave unavailable"
        : saveStatus === "unsaved"
          ? "Unsaved changes"
          : saveStatus === "saving"
            ? "Saving..."
            : saveStatus === "error"
              ? retryAfterUntil > Date.now()
                ? "Save paused briefly. Retrying when allowed."
                : "Could not save. Retry to try again."
              : saveStatus === "saved"
                ? "Saved" + (lastSavedLabel ? " at " + lastSavedLabel : "")
                : "Draft ready";

  useEffect(() => {
    if (resumeLoadState !== "ready" || !BACKEND_RESUME_URL) return undefined;
    if (resumeSnapshot === lastSavedSnapshotRef.current) {
      setSaveStatus((status) => status === "saving" ? status : hasPreviousData ? "saved" : "ready");
      return undefined;
    }

    setSaveStatus((status) => status === "saving" || status === "error" ? status : "unsaved");
    const retryDelay = Math.max(AUTOSAVE_DEBOUNCE_MS, retryAfterRef.current - Date.now());
    const timer = window.setTimeout(async () => {
      const dataToSave = getPersistableResumeData(resumeDataRef.current);
      const updates = getChangedResumeFields(dataToSave, lastSavedSnapshotRef.current);
      if (Object.keys(updates).length === 0) return;

      if (resumeSaveInFlightRef.current) {
        pendingAutosaveRef.current = true;
        return;
      }

      await saveAutosave(dataToSave);
    }, retryDelay);

    return () => window.clearTimeout(timer);
  }, [resumeSnapshot, resumeLoadState, autosaveRetry, hasPreviousData, saveAutosave]);

  const updateEducationField = (index, field, value) => {
    const copy = [...education];
    copy[index] = { ...copy[index], [field]: value };
    setEducation(copy);
  };

  const updateExperienceField = (index, field, value) => {
    const copy = [...experience];
    copy[index] = { ...copy[index], [field]: value };
    setExperience(copy);
  };

  const updateExperienceDate = (index, field, value) => {
    const copy = [...experience];
    const updated = { ...copy[index], [field]: value };
    if (field === "currentlyWorking" && value) updated.endMonthYear = "";

    const duration = buildExperienceDuration(updated);
    updated.duration = duration ||
      (updated.startMonthYear || updated.endMonthYear || updated.currentlyWorking ? "" : updated.duration);
    copy[index] = updated;
    setExperience(copy);
  };

  const updateProjectField = (index, field, value) => {
    const copy = [...projects];
    copy[index] = { ...copy[index], [field]: value };
    setProjects(copy);
  };

  const updateSkill = (index, value) => {
    const copy = [...skills];
    copy[index] = value;
    setSkills(copy);
  };

  return (
    <div className="resume-builder-container">
      <div className="resume-save-bar">
        <span className={"resume-save-status is-" + saveStatus} role="status" aria-live="polite">
          {saveStatusMessage}
        </span>
        {saveStatus === "error" && resumeLoadState !== "error" && (
          <button className="resume-retry-button" type="button" onClick={handleRetrySave}>
            Retry
          </button>
        )}
        <button
          className="resume-save-button"
          type="button"
          onClick={() => saveToBackend()}
          disabled={resumeLoadState === "loading" || saveStatus === "saving"}
        >
          Save draft
        </button>
      </div>

      <div className="resume-workflow">
      <ol
        className="resume-builder-steps"
        aria-label="Resume steps"
      >
        {RESUME_STEPS.map((step, index) => {
          const isActive = index === activeStep;
          const isComplete = isResumeStepComplete(index, resumeDataRef.current, skippedSteps);
          const isLocked = index > maxUnlockedStep && !isComplete;
          return (
            <li
              key={step.label}
              className={isActive ? "is-active" : isComplete ? "is-complete" : isLocked ? "is-locked" : "is-available"}
            >
              <button
                className="resume-step-marker"
                type="button"
                onClick={() => handleSelectStep(index)}
                disabled={resumeLoadState === "loading" || isLocked}
                aria-current={isActive ? "step" : undefined}
                aria-label={`${step.label}, step ${index + 1}${isLocked ? ", not complete" : ""}`}
              >
                {index + 1}
              </button>
              <small>{step.label}</small>
            </li>
          );
        })}
      </ol>

      <div className="resume-workflow-content">
      {stepErrors.length > 0 && (
        <div className="resume-step-errors" role="alert">
          <strong>Complete this step before continuing:</strong>
          <ul>{stepErrors.map((error) => <li key={error}>{error}</li>)}</ul>
        </div>
      )}

      <fieldset className="resume-step-fieldset" disabled={resumeLoadState === "loading"}>
      {/* PERSONAL INFO */}
      <section hidden={activeStep !== 0}>
        <h3>Personal Information</h3>
        <div className="input-group">
          <input
            placeholder="Full Name"
            value={personalInfo.name}
            onChange={(e) => setPersonalInfo({ ...personalInfo, name: e.target.value })}
          />
          <input
            type="email"
            placeholder="Email"
            value={personalInfo.email}
            onChange={(e) => setPersonalInfo({ ...personalInfo, email: e.target.value })}
          />
          <input
            placeholder="Phone"
            value={personalInfo.phone}
            onChange={(e) => setPersonalInfo({ ...personalInfo, phone: e.target.value })}
          />
          <input
            placeholder="Address / Location"
            value={personalInfo.address}
            onChange={(e) => setPersonalInfo({ ...personalInfo, address: e.target.value })}
          />
          <input
            placeholder="LinkedIn Link"
            value={personalInfo.linkedinLink || ""}
            onChange={(e) =>
              setPersonalInfo({ ...personalInfo, linkedinLink: e.target.value })
            }
          />
          <input
            placeholder="GitHub Link"
            value={personalInfo.githubLink || ""}
            onChange={(e) =>
              setPersonalInfo({ ...personalInfo, githubLink: e.target.value })
            }
          />
          <textarea
            placeholder="Professional Summary"
            value={personalInfo.summary}
            onChange={(e) => setPersonalInfo({ ...personalInfo, summary: e.target.value })}
          />
        </div>
      </section>

      {/* EDUCATION */}
      <section hidden={activeStep !== 1}>
        <h3>Education</h3>
        {education.map((edu, i) => (
          <div key={i} className="input-group">
            <input
              placeholder="School"
              value={edu.school}
              onChange={(e) => updateEducationField(i, "school", e.target.value)}
            />
            <input
              placeholder="Degree"
              value={edu.degree}
              onChange={(e) => updateEducationField(i, "degree", e.target.value)}
            />
            <MonthYearPicker
              id={`education-start-${i}`}
              placeholder="Start month/year"
              value={edu.startYear || ""}
              onChange={(value) => updateEducationField(i, "startYear", value)}
            />
            <MonthYearPicker
              id={`education-end-${i}`}
              placeholder="End month/year"
              value={edu.endYear || ""}
              onChange={(value) => updateEducationField(i, "endYear", value)}
            />
            <button className="delete-btn" onClick={() => removeEducation(i)}>
              Delete
            </button>
          </div>
        ))}
        <button className="add-btn" type="button" onClick={addEducation} aria-label="Add education" title="Add education">
          +
        </button>
      </section>

      {/* EXPERIENCE */}
      <section hidden={activeStep !== 2}>
        <h3>Experience</h3>
        {experience.map((exp, i) => (
          <div key={i} className="input-group">
            <input
              placeholder="Company"
              value={exp.company}
              onChange={(e) => updateExperienceField(i, "company", e.target.value)}
            />
            <input
              placeholder="Position"
              value={exp.position}
              onChange={(e) => updateExperienceField(i, "position", e.target.value)}
            />
            <MonthYearPicker
              id={`experience-start-${i}`}
              placeholder="Start month/year"
              value={exp.startMonthYear || ""}
              onChange={(value) => updateExperienceDate(i, "startMonthYear", value)}
            />
            <MonthYearPicker
              id={`experience-end-${i}`}
              placeholder={exp.currentlyWorking ? "Present" : "End month/year"}
              ariaLabel="End month/year"
              value={exp.endMonthYear || ""}
              disabled={Boolean(exp.currentlyWorking)}
              onChange={(value) => updateExperienceDate(i, "endMonthYear", value)}
            />
            <label className="resume-current-role">
              <input
                type="checkbox"
                checked={Boolean(exp.currentlyWorking)}
                onChange={(e) => updateExperienceDate(i, "currentlyWorking", e.target.checked)}
              />
              <span>I currently work here</span>
            </label>
            <textarea
              placeholder="Description"
              value={exp.description}
              onChange={(e) => updateExperienceField(i, "description", e.target.value)}
            />
            <button className="delete-btn" onClick={() => removeExperience(i)}>
              Delete
            </button>
          </div>
        ))}
        <button className="add-btn" type="button" onClick={addExperience} aria-label="Add experience" title="Add experience">
          +
        </button>
      </section>

      {/* SKILLS */}
      <section hidden={activeStep !== 3}>
        <h3>Skills</h3>
        {skills.map((skill, i) => (
          <div key={i} className="input-group skill-input-group">
            <input
              placeholder="Skill"
              value={skill}
              onChange={(e) => updateSkill(i, e.target.value)}
            />
            <button className="delete-btn" onClick={() => removeSkill(i)}>
              Delete
            </button>
          </div>
        ))}
        <button className="add-btn" type="button" onClick={addSkill} aria-label="Add skill" title="Add skill">
          +
        </button>
      </section>

      {/* PROJECTS */}
      <section hidden={activeStep !== 4}>
        <h3>Projects</h3>
        {projects.map((proj, i) => (
          <div key={i} className="input-group">
            <input
              placeholder="Project Title"
              value={proj.title}
              onChange={(e) => updateProjectField(i, "title", e.target.value)}
            />
            <textarea
              placeholder="Description"
              value={proj.description}
              onChange={(e) => updateProjectField(i, "description", e.target.value)}
            />
            <input
              placeholder="GitHub Link"
              value={proj.githubLink}
              onChange={(e) => updateProjectField(i, "githubLink", e.target.value)}
            />
            <input
              placeholder="Live Link"
              value={proj.liveLink}
              onChange={(e) => updateProjectField(i, "liveLink", e.target.value)}
            />
            <input
              placeholder="Other/Social Link (optional)"
              value={proj.otherLink}
              onChange={(e) => updateProjectField(i, "otherLink", e.target.value)}
            />
            <button className="delete-btn" onClick={() => removeProject(i)}>
              Delete
            </button>
          </div>
        ))}
        <button className="add-btn" type="button" onClick={addProject} aria-label="Add project" title="Add project">
          +
        </button>
      </section>
      </fieldset>

      {activeStep > 0 &&
        activeStep < RESUME_STEPS.length - 1 &&
        !stepHasContent(activeStep, resumeDataRef.current) && (
          <p className="resume-step-hint">Optional section. Choose Next to continue without adding details.</p>
        )}

      <div className="resume-review-step" hidden={activeStep !== RESUME_STEPS.length - 1}>
      {/* RESUME PREVIEW */}
      <div id="resume-preview" className="resume-preview" ref={resumeRef}>
        <h2>{personalInfo.name || "My Resume"}</h2>

        <p className="contact-line">
          {personalInfo.phone && `Phone: ${personalInfo.phone}`}
          {personalInfo.email && personalInfo.phone && " | "}
          {personalInfo.email && (
            <a href={`mailto:${personalInfo.email}`}>{`Email: ${personalInfo.email}`}</a>
          )}
          {personalInfo.githubLink && (personalInfo.email || personalInfo.phone) && " | "}
          {personalInfo.githubLink && (
            <a href={personalInfo.githubLink} target="_blank" rel="noopener noreferrer">
              {`Github: ${personalInfo.githubLink}`}
            </a>
          )}
          {personalInfo.linkedinLink &&
            (personalInfo.email || personalInfo.phone || personalInfo.githubLink) &&
            " | "}
          {personalInfo.linkedinLink && (
            <a href={personalInfo.linkedinLink} target="_blank" rel="noopener noreferrer">
              {`Linkedin: ${personalInfo.linkedinLink}`}
            </a>
          )}
        </p>

        <p className="address-line">{personalInfo.address}</p>
        <p className="summary-line">
          <em>{personalInfo.summary}</em>
        </p>

        <section>
          <h3>Education</h3>
          <ul>
            {education.map((edu, i) => (
              <li key={i}>
                <strong>{edu.school || "School"}</strong> - {edu.degree || "Degree"}
                {((edu.startYear || edu.endYear) && " (") || ""}
                {edu.startYear}
                {(edu.startYear && edu.endYear && " - ") || ""}
                {edu.endYear || ""}
                {((edu.startYear || edu.endYear) && ")") || ""}
              </li>
            ))}
          </ul>
        </section>

        <section>
          <h3>Experience</h3>
          <ul>
            {experience.map((exp, i) => (
              <li key={i}>
                <strong>{exp.company || "Company"}</strong> - {exp.position || "Position"} (
                {exp.duration || "Duration"})
                <br />
                {exp.description || "Description..."}
              </li>
            ))}
          </ul>
        </section>

        <section>
          <h3>Skills</h3>
          <ul className="skill-list">
            {skills.length > 0 ? (
              skills.map((s, i) => <li key={i}>{s}</li>)
            ) : (
              <li>No skills added yet</li>
            )}
          </ul>
        </section>

        <section>
          <h3>Projects</h3>
          <ul>
            {projects.map((proj, i) => (
              <li key={i}>
                <strong>{proj.title || "Project Title"}</strong>
                <br />
                {proj.description || "Description..."}
                <br />
                {proj.githubLink && (
                  <a href={proj.githubLink} target="_blank" rel="noreferrer">
                    <strong>GitHub</strong>
                  </a>
                )}
                {proj.liveLink && (
                  <>
                    {" | "}
                    <a href={proj.liveLink} target="_blank" rel="noreferrer">
                      <strong>Live</strong>
                    </a>
                  </>
                )}
                {proj.otherLink && (
                  <>
                    {" | "}
                    <a href={proj.otherLink} target="_blank" rel="noreferrer">
                      <strong>Other</strong>
                    </a>
                  </>
                )}
              </li>
            ))}
          </ul>
        </section>
      </div>
      </div>
      <div className="resume-step-navigation">
        <button
          className="resume-back-button"
          type="button"
          onClick={handleBack}
          disabled={resumeLoadState === "loading" || activeStep === 0}
        >
          Previous
        </button>
        {activeStep < RESUME_STEPS.length - 1 && (
          <button
            className="resume-continue-button"
            type="button"
            onClick={handleContinue}
            disabled={resumeLoadState === "loading"}
          >
            Next
          </button>
        )}
        {activeStep === RESUME_STEPS.length - 1 && (
          <button
            className="pdf-btn"
            type="button"
            onClick={handleSaveAndPrint}
            disabled={saveStatus === "saving" || resumeLoadState === "loading"}
          >
            Download resume
          </button>
        )}
      </div>
      </div>
      </div>
      {unsavedPromptOpen && createPortal(
        <div
          className="resume-unsaved-overlay"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) dismissUnsavedPrompt();
          }}
          onKeyDown={(event) => {
            if (event.key === "Escape") dismissUnsavedPrompt();
          }}
        >
          <section
            className="resume-unsaved-dialog"
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="resume-unsaved-title"
            aria-describedby="resume-unsaved-description"
          >
            <h2 id="resume-unsaved-title">Unsaved changes</h2>
            <p id="resume-unsaved-description">
              Your latest resume changes haven’t been confirmed as saved. Save before continuing, or leave anyway.
            </p>
            {saveStatus === "error" && (
              <p className="resume-unsaved-error" role="status">
                The latest save didn’t complete. You can try again now.
              </p>
            )}
            <div className="resume-unsaved-actions">
              <button
                className="resume-unsaved-save"
                type="button"
                onClick={saveBeforeNavigation}
                disabled={saveStatus === "saving" || resumeLoadState === "loading"}
              >
                {saveStatus === "saving" ? "Saving…" : "Save and continue"}
              </button>
              <button
                className="resume-unsaved-stay"
                type="button"
                onClick={dismissUnsavedPrompt}
                autoFocus
              >
                Keep editing
              </button>
              <button
                className="resume-unsaved-leave"
                type="button"
                onClick={leaveWithoutSaving}
              >
                Leave without saving
              </button>
            </div>
          </section>
        </div>,
        document.body
      )}
    </div>
  );
};

export default ResumeBuilder;
