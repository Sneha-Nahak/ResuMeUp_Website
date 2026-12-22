import { useContext, useRef, useCallback, useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { createPortal } from "react-dom";
import { ResumeContext } from "../context/ResumeContext";
import { useReactToPrint } from "react-to-print";
import MonthYearPicker from "../components/MonthYearPicker";
import FormControl from "@mui/material/FormControl";
import IconButton from "@mui/material/IconButton";
import InputAdornment from "@mui/material/InputAdornment";
import MenuItem from "@mui/material/MenuItem";
import OutlinedInput from "@mui/material/OutlinedInput";
import Select from "@mui/material/Select";
import { FiChevronDown } from "react-icons/fi";
import "../styles/resume.css";
import ResumeDocument from "../resume-templates/ResumeDocument";
import TemplateChooser from "../resume-templates/TemplateChooser";
import { DEFAULT_RESUME_ACCENT_COLOR, isResumeAccentColor, isResumeTemplateId, RESUME_TEMPLATES } from "../resume-templates/registry";

const BACKEND_SAVE_URL = import.meta.env.VITE_BACKEND_API_URL;
const BACKEND_RESUME_URL = BACKEND_SAVE_URL
  ? `${BACKEND_SAVE_URL.replace(/\/(?:save|fetch|autosave)\/?$/, "").replace(/\/+$/, "")}/`
  : "";
const BACKEND_FETCH_URL = BACKEND_RESUME_URL;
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

const trimResumeStrings = (value) => {
  if (typeof value === "string") return value.trim();
  if (Array.isArray(value)) return value.map(trimResumeStrings);
  if (!value || typeof value !== "object") return value;

  return Object.fromEntries(
    Object.entries(value).map(([field, nestedValue]) => [field, trimResumeStrings(nestedValue)])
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

const formatLastSavedLabel = (timestamp) => {
  const savedAt = new Date(timestamp);
  if (Number.isNaN(savedAt.getTime())) return '';

  const now = new Date();
  const time = savedAt.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
  if (savedAt.toDateString() === now.toDateString()) return `Saved at ${time}`;

  const yesterday = new Date(now);
  yesterday.setDate(yesterday.getDate() - 1);
  if (savedAt.toDateString() === yesterday.toDateString()) return `Saved yesterday at ${time}`;

  const dateOptions = { month: 'short', day: 'numeric' };
  if (savedAt.getFullYear() !== now.getFullYear()) dateOptions.year = 'numeric';
  const date = savedAt.toLocaleDateString([], dateOptions);
  return `Saved on ${date} at ${time}`;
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
  { label: "Template" },
  { label: "Review" },
];
const TEMPLATE_STEP_INDEX = RESUME_STEPS.findIndex((step) => step.label === "Template");
const REVIEW_STEP_INDEX = RESUME_STEPS.findIndex((step) => step.label === "Review");

const DEGREE_OPTIONS = [
  "High School Diploma",
  "GED",
  "Certificate",
  "Diploma",
  "Associate Degree",
  "Bachelor's Degree",
  "Bachelor of Arts (BA)",
  "Bachelor of Science (BS)",
  "Bachelor of Engineering (BE)",
  "Bachelor of Technology (BTech)",
  "Master's Degree",
  "Master of Arts (MA)",
  "Master of Science (MS)",
  "Master of Business Administration (MBA)",
  "Master of Engineering (ME)",
  "Master of Technology (MTech)",
  "Doctor of Philosophy (PhD)",
  "Professional Degree",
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
  linkedinLink: "LinkedIn link",
  githubLink: "GitHub link",
  liveLink: "live link",
  otherLink: "other link",
};

const hasValue = (value) => typeof value === "boolean"
  ? value
  : String(value ?? "").trim().length > 0;

const isValidMonthYear = (value) => /^\d{4}-(0[1-9]|1[0-2])$/.test(String(value ?? ""));

const isDateRangeInvalid = (startDate, endDate) =>
  hasValue(startDate) && hasValue(endDate) &&
  isValidMonthYear(startDate) && isValidMonthYear(endDate) &&
  startDate > endDate;

const sanitizeResumeName = (value) =>
  String(value ?? "")
    .replace(/[^\p{L}\p{M}\s]/gu, "")
    .replace(/\s+/g, " ")
    .replace(/(^| )(\p{L})/gu, (_, space, letter) => `${space}${letter.toLocaleUpperCase()}`);

const capitalizeResumeWords = (value) =>
  String(value ?? "").replace(/(^|\s)(\p{L})/gu, (_, whitespace, letter) =>
    `${whitespace}${letter.toLocaleUpperCase()}`
  );

const isValidResumeName = (value) =>
  /^\p{Lu}[\p{L}\p{M}]*(?: \p{Lu}[\p{L}\p{M}]*)*$/u.test(String(value ?? "").trim());

const isValidResumePhone = (value) => {
  const phone = String(value ?? "").trim();
  return /^\d{7,15}$/.test(phone);
};

const isValidResumeEmail = (value) =>
  /^[^\s@]+@(?:[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?\.)+[A-Za-z]{2,63}$/.test(String(value ?? "").trim());

const parseResumeUrl = (value) => {
  if (!hasValue(value)) return null;
  try {
    return new URL(String(value).trim());
  } catch {
    return null;
  }
};

const isValidWebUrl = (value) => {
  if (!hasValue(value)) return true;
  const url = parseResumeUrl(value);
  return Boolean(url && ["http:", "https:"].includes(url.protocol) && url.hostname);
};

const getProjectWebLinkError = (value) =>
  hasValue(value) && !isValidWebUrl(value)
    ? "Enter a valid URL beginning with http:// or https://."
    : "";

const isValidLinkedInUrl = (value) => {
  if (!hasValue(value)) return true;
  const url = parseResumeUrl(value);
  return Boolean(url && ["http:", "https:"].includes(url.protocol) && /(^|\.)linkedin\.com$/i.test(url.hostname));
};

const isValidGitHubUrl = (value) => {
  if (!hasValue(value)) return true;
  const url = parseResumeUrl(value);
  return Boolean(url && ["http:", "https:"].includes(url.protocol) && /(^|\.)github\.(com|io)$/i.test(url.hostname));
};



const PERSONAL_INFO_REQUIRED_MESSAGES = {
  name: "Enter your full name.",
  email: "Enter your email address.",
  phone: "Enter your phone number.",
  address: "Enter your address or location.",
  linkedinLink: "Enter your LinkedIn profile URL.",
  githubLink: "Enter your GitHub profile URL.",
  summary: "Enter your professional summary.",
};

const getPersonalInfoFieldError = (field, personalInfo, showRequired = false) => {
  const value = String(personalInfo?.[field] ?? "").trim();

  if (!value && showRequired) return PERSONAL_INFO_REQUIRED_MESSAGES[field] || "";

  if (field === "name") {
    return isValidResumeName(value)
      ? ""
      : "Use letters and spaces only, and capitalize the first letter of each word.";
  }
  if (field === "email") {
    return isValidResumeEmail(value) ? "" : "Enter a valid email address.";
  }
  if (field === "phone") {
    return isValidResumePhone(value) ? "" : "Enter 7 to 15 digits only.";
  }
  if (field === "linkedinLink" && !isValidLinkedInUrl(value)) {
    return "Enter a valid LinkedIn URL from linkedin.com.";
  }
  if (field === "githubLink" && !isValidGitHubUrl(value)) {
    return "Enter a valid GitHub URL from github.com or github.io.";
  }
  return "";
};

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

const normalizeResumeData = (data = {}) => trimResumeStrings({
  templateId: isResumeTemplateId(data.templateId) ? data.templateId : "",
  accentColor: isResumeAccentColor(data.accentColor) ? data.accentColor : "",
  personalInfo: { ...EMPTY_PERSONAL_INFO, ...(data.personalInfo || {}) },
  education: Array.isArray(data.education)
    ? data.education.map((entry) => ({
        ...entry,
        startYear: entry.startYear || "",
        endYear: entry.endYear || entry.year || "",
      })).filter((entry) => ["school", "degree", "startYear", "endYear", "year"].some((field) => hasValue(entry[field])))
    : [],
  experience: Array.isArray(data.experience)
    ? data.experience.map(normalizeExperienceEntry).filter((entry) =>
        ["company", "position", "duration", "startMonthYear", "endMonthYear", "description"].some((field) => hasValue(entry[field]))
      )
    : [],
  projects: Array.isArray(data.projects) ? data.projects.filter((entry) => ["title", "description", "githubLink", "liveLink", "otherLink"].some((field) => hasValue(entry[field]))) : [],
  skills: Array.isArray(data.skills) ? data.skills.filter(hasValue) : [],
});

const hasAnyFieldValue = (entry, fields) => fields.some((field) => hasValue(entry?.[field]));

const getPersistableResumeData = (data) => ({
  templateId: isResumeTemplateId(data.templateId) ? data.templateId : "",
  accentColor: isResumeAccentColor(data.accentColor) ? data.accentColor : DEFAULT_RESUME_ACCENT_COLOR,
  personalInfo: trimResumeStrings(stripProtectedResumeFields(data.personalInfo || EMPTY_PERSONAL_INFO)),
  education: (data.education || [])
    .filter((entry) => hasAnyFieldValue(entry, ["school", "degree", "startYear", "endYear", "year"]))
    .map((entry) => trimResumeStrings(stripProtectedResumeFields(entry))),
  experience: (data.experience || [])
    .filter((entry) => hasAnyFieldValue(entry, [
      "company", "position", "duration", "startMonthYear", "endMonthYear", "description",
    ]))
    .map((entry) => trimResumeStrings(stripProtectedResumeFields(entry))),
  projects: (data.projects || [])
    .filter((entry) => hasAnyFieldValue(entry, ["title", "description", "githubLink", "liveLink", "otherLink"]))
    .map((entry) => trimResumeStrings(stripProtectedResumeFields(entry))),
  skills: trimResumeStrings((data.skills || []).filter(hasValue)),
});

const hasResumeContent = (data) =>
  Object.values(data.personalInfo).some(hasValue) ||
  data.education.length > 0 ||
  data.experience.length > 0 ||
  data.projects.length > 0 ||
  data.skills.length > 0;

const EMPTY_RESUME_SNAPSHOT = JSON.stringify(getPersistableResumeData({
  personalInfo: EMPTY_PERSONAL_INFO,
  education: [{ school: "", degree: "", startYear: "", endYear: "" }],
  experience: [{ company: "", position: "", duration: "", description: "" }],
  projects: [{ title: "", description: "", githubLink: "", liveLink: "", otherLink: "" }],
  skills: [""],
}));

const validateResumeStep = (step, data, templateId = "") => {
  if (step === TEMPLATE_STEP_INDEX) return isResumeTemplateId(templateId) ? [] : ["Choose a resume template before continuing."];
  if (step === REVIEW_STEP_INDEX) return [];
  if (step === 0) {
    const errors = [];
    const personalInfo = data.personalInfo || EMPTY_PERSONAL_INFO;
    const name = String(personalInfo.name || "").trim();
    const email = String(personalInfo.email || "").trim();
    const phone = String(personalInfo.phone || "").trim();
    const address = String(personalInfo.address || "").trim();
    const linkedinLink = String(personalInfo.linkedinLink || "").trim();
    const githubLink = String(personalInfo.githubLink || "").trim();
    const summary = String(personalInfo.summary || "").trim();

    if (!name) errors.push("Enter your full name.");
    else if (!isValidResumeName(name)) {
      errors.push("Use letters and spaces only, and capitalize the first letter of each word.");
    }
    if (!email) errors.push("Enter your email address.");
    else if (!isValidResumeEmail(email)) errors.push("Enter a valid email address with one @ and a valid domain.");
    if (!phone) errors.push("Enter your phone number.");
    else if (!isValidResumePhone(phone)) errors.push("Enter a phone number using 7 to 15 digits only.");
    if (!address) errors.push("Enter your address or location.");
    if (!linkedinLink) errors.push("Enter your LinkedIn profile URL.");
    else if (!isValidLinkedInUrl(linkedinLink)) errors.push("Enter a valid LinkedIn link from linkedin.com.");
    if (!githubLink) errors.push("Enter your GitHub profile URL.");
    else if (!isValidGitHubUrl(githubLink)) errors.push("Enter a valid GitHub link from github.com or github.io.");
    if (!summary) errors.push("Enter your professional summary.");
    return errors;
  }

  const specs = {
    1: { key: "education", label: "Education", fields: ["school", "degree", "startYear", "endYear"] },
    2: { key: "experience", label: "Experience", fields: ["company", "position", "startMonthYear", "description"] },
    4: { key: "projects", label: "Project", fields: ["title", "description"] },
  };
  const spec = specs[step];
  if (!spec) return [];

  const dateFields = step === 1 ? ["startYear", "endYear"] : ["startMonthYear", "endMonthYear"];
  const urlValidators = step === 4
    ? { githubLink: isValidGitHubUrl, liveLink: isValidWebUrl, otherLink: isValidWebUrl }
    : {};

  return (data[spec.key] || []).flatMap((entry, index) => {
    if (!Object.values(entry).some(hasValue)) return [];
    const rowErrors = [];
    const missing = spec.fields.filter((field) => !hasValue(entry[field]));
    if (step === 2 && !entry.currentlyWorking && !hasValue(entry.endMonthYear)) {
      missing.push("endMonthYear");
    }
    if (missing.length) {
      rowErrors.push(spec.label + " " + (index + 1) + ": complete " + missing.map((field) => RESUME_FIELD_LABELS[field] || field).join(", ") + ".");
    }

    dateFields.forEach((field) => {
      if (hasValue(entry[field]) && !isValidMonthYear(entry[field])) {
        rowErrors.push(`${spec.label} ${index + 1}: choose a valid ${RESUME_FIELD_LABELS[field]}.`);
      }
    });
    const [startDate, endDate] = dateFields;
    if (isDateRangeInvalid(entry[startDate], entry[endDate])) {
      rowErrors.push(`${spec.label} ${index + 1}: end date must be the same as or later than the start date.`);
    }

    Object.entries(urlValidators).forEach(([field, isValid]) => {
      if (!isValid(entry[field])) {
        const requirement = field === "githubLink"
          ? "a link from github.com or github.io"
          : "a valid URL beginning with http:// or https://";
        rowErrors.push(`${spec.label} ${index + 1}: ${RESUME_FIELD_LABELS[field]} must be ${requirement}.`);
      }
    });
    return rowErrors;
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

const isResumeStepComplete = (step, data, skippedSteps, templateId) => {
  if (step === REVIEW_STEP_INDEX) {
    return RESUME_STEPS.slice(0, REVIEW_STEP_INDEX).every((_, index) =>
      isResumeStepComplete(index, data, skippedSteps, templateId)
    );
  }
  if (step === TEMPLATE_STEP_INDEX) return isResumeTemplateId(templateId);
  if (validateResumeStep(step, data, templateId).length) return false;
  return step === 0 || stepHasContent(step, data) || skippedSteps.has(step);
};

const ResumeBuilder = ({ registerNavigationGuard }) => {
  const [searchParams] = useSearchParams();
  const requestedTemplateId = searchParams.get("template") || "";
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
    selectedTemplateId,
    setSelectedTemplateId,
    accentColor,
    setAccentColor,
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
  const [touchedPersonalFields, setTouchedPersonalFields] = useState({});
  const [touchedProjectLinks, setTouchedProjectLinks] = useState({});
  const [contactFieldsValidated, setContactFieldsValidated] = useState(false);
  const [otherDegreeRows, setOtherDegreeRows] = useState(() => new Set());
  const [unsavedPromptOpen, setUnsavedPromptOpen] = useState(false);
  const resumeSaveInFlightRef = useRef(false);
  const retryAfterRef = useRef(0);
  const lastSavedSnapshotRef = useRef(EMPTY_RESUME_SNAPSHOT);
  const pendingNavigationRef = useRef(null);
  const resumeData = { personalInfo, education, experience, projects, skills, templateId: selectedTemplateId, accentColor };
  const resumeSnapshot = JSON.stringify(getPersistableResumeData(resumeData));
  const resumeDataRef = useRef(resumeData);
  const resumeSnapshotRef = useRef(resumeSnapshot);
  const isResumeDirty = resumeLoadState !== "loading" && resumeSnapshot !== lastSavedSnapshotRef.current;
  const isResumeDirtyRef = useRef(isResumeDirty);
  const touchPersonalField = (field) =>
    setTouchedPersonalFields((touched) => ({ ...touched, [field]: true }));
  const personalFieldError = (field) => {
    const shouldShow = touchedPersonalFields[field] || contactFieldsValidated;
    return shouldShow ? getPersonalInfoFieldError(field, personalInfo, shouldShow) : "";
  };
  resumeDataRef.current = resumeData;
  resumeSnapshotRef.current = resumeSnapshot;
  isResumeDirtyRef.current = isResumeDirty;

  useEffect(() => {
    if (isResumeTemplateId(requestedTemplateId)) setSelectedTemplateId(requestedTemplateId);
  }, [requestedTemplateId, setSelectedTemplateId]);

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

    if (cachedEntry?.status === "found" && cachedEntry.resumeData) {
      const fetchedData = normalizeResumeData(cachedEntry.resumeData);
      setPersonalInfo(fetchedData.personalInfo);
      setEducation(fetchedData.education);
      setExperience(fetchedData.experience);
      setProjects(fetchedData.projects);
      setSkills(fetchedData.skills);
      if (isResumeTemplateId(requestedTemplateId)) setSelectedTemplateId(requestedTemplateId);
      else if (isResumeTemplateId(fetchedData.templateId)) setSelectedTemplateId(fetchedData.templateId);
      if (isResumeAccentColor(fetchedData.accentColor)) setAccentColor(fetchedData.accentColor);
      setHasPreviousData(true);
      lastSavedSnapshotRef.current = cachedEntry.snapshot || JSON.stringify(getPersistableResumeData(fetchedData));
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
              entry.resumeData = normalizeResumeData(result.resumeData);
              entry.snapshot = JSON.stringify(
                getPersistableResumeData(entry.resumeData)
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
      if (isResumeTemplateId(requestedTemplateId)) setSelectedTemplateId(requestedTemplateId);
      else if (isResumeTemplateId(fetchedData.templateId)) setSelectedTemplateId(fetchedData.templateId);
      if (isResumeAccentColor(fetchedData.accentColor)) setAccentColor(fetchedData.accentColor);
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
  }, [setPersonalInfo, setEducation, setExperience, setProjects, setSkills, requestedTemplateId, setSelectedTemplateId, setAccentColor]);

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
        return null;
      }

      const persistableData = getPersistableResumeData(dataToSave);
      if (!hasPreviousData && !hasResumeContent(persistableData)) {
        setSaveStatus("ready");
        return false;
      }

      const snapshot = JSON.stringify(persistableData);
      if (snapshot === lastSavedSnapshotRef.current) {
        setSaveStatus(hasPreviousData ? "saved" : "ready");
        return hasPreviousData;
      }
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
          body: JSON.stringify(persistableData),
        });
        const responseData = await response.json().catch(() => ({}));

        if (!response.ok) {
          if (response.status === 429) {
            const retryAt = Date.now() + getRetryAfterMs(response);
            retryAfterRef.current = Math.max(retryAfterRef.current, retryAt);
            setRetryAfterUntil(retryAfterRef.current);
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
          resumeData: normalizeResumeData(persistableData),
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
      }
    },
    [hasPreviousData]
  );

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

  const leaveWithoutSaving = () => {
    let savedData = {};
    try {
      savedData = JSON.parse(lastSavedSnapshotRef.current || EMPTY_RESUME_SNAPSHOT);
    } catch {
      savedData = {};
    }

    const restoredData = normalizeResumeData(savedData);
    setSelectedTemplateId(isResumeTemplateId(requestedTemplateId) ? requestedTemplateId : restoredData.templateId);
    setAccentColor(isResumeAccentColor(restoredData.accentColor) ? restoredData.accentColor : DEFAULT_RESUME_ACCENT_COLOR);
    const restoredEditorData = {
      ...restoredData,
      education: restoredData.education.length
        ? restoredData.education
        : [{ school: "", degree: "", startYear: "", endYear: "" }],
      experience: restoredData.experience.length
        ? restoredData.experience
        : [{ company: "", position: "", duration: "", startMonthYear: "", endMonthYear: "", currentlyWorking: false, description: "" }],
      projects: restoredData.projects.length
        ? restoredData.projects
        : [{ title: "", description: "", githubLink: "", liveLink: "", otherLink: "" }],
      skills: restoredData.skills.length ? restoredData.skills : [""],
    };
    resumeDataRef.current = restoredEditorData;
    resumeSnapshotRef.current = JSON.stringify(getPersistableResumeData(restoredEditorData));
    isResumeDirtyRef.current = resumeSnapshotRef.current !== lastSavedSnapshotRef.current;
    setPersonalInfo(restoredEditorData.personalInfo);
    setEducation(restoredEditorData.education);
    setExperience(restoredEditorData.experience);
    setProjects(restoredEditorData.projects);
    setSkills(restoredEditorData.skills);
    setStepErrors([]);
    setSaveStatus(hasPreviousData ? "saved" : "ready");
    finishPendingNavigation();
  };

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
    if (!retryAfterUntil) return undefined;
    const timer = window.setTimeout(() => {
      retryAfterRef.current = 0;
      setRetryAfterUntil(0);
    }, Math.max(0, retryAfterUntil - Date.now()));
    return () => window.clearTimeout(timer);
  }, [retryAfterUntil]);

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
    const data = resumeDataRef.current;
    const invalidStep = RESUME_STEPS.findIndex((_, step) => validateResumeStep(step, data, selectedTemplateId).length > 0);
    if (invalidStep >= 0) {
      const errors = validateResumeStep(invalidStep, data, selectedTemplateId);
      if (invalidStep === 0) setContactFieldsValidated(true);
      requestGuardedNavigation(() => {
        setActiveStep(invalidStep);
        setStepErrors(errors);
      });
      return;
    }

    const saveSuccess = await saveToBackend();

    if (saveSuccess && triggerPrint) {
      triggerPrint();
    }
  };

  const handleContinue = () => {
    const data = resumeDataRef.current;
    if (activeStep === 0) setContactFieldsValidated(true);
    const errors = validateResumeStep(activeStep, data, selectedTemplateId);
    setStepErrors(errors);
    if (errors.length) return;
    const nextStep = Math.min(activeStep + 1, RESUME_STEPS.length - 1);
    requestGuardedNavigation(() => {
      const currentData = resumeDataRef.current;
      if (
        activeStep > 0 &&
        activeStep < TEMPLATE_STEP_INDEX &&
        !stepHasContent(activeStep, currentData)
      ) {
        setSkippedSteps((steps) => new Set(steps).add(activeStep));
      }
      setMaxUnlockedStep((step) => Math.max(step, nextStep));
      setActiveStep(nextStep);
      setStepErrors([]);
    });
  };

  const handleSelectStep = (step) => {
    const data = resumeDataRef.current;
    if (step > activeStep) {
      for (let currentStep = activeStep; currentStep < step; currentStep += 1) {
        const errors = validateResumeStep(currentStep, data, selectedTemplateId);
        if (errors.length) {
          if (currentStep === 0) setContactFieldsValidated(true);
          requestGuardedNavigation(() => {
            setActiveStep(currentStep);
            setStepErrors(errors);
          });
          return;
        }
      }
    }

    const isComplete = isResumeStepComplete(step, data, skippedSteps, selectedTemplateId);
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

  const lastSavedLabel = lastSavedAt ? formatLastSavedLabel(lastSavedAt) : "";
  const saveStatusMessage = resumeLoadState === "error"
    ? "Could not load the saved resume."
    : saveStatus === "loading"
      ? "Loading saved resume..."
      : saveStatus === "unavailable"
        ? "Saving unavailable"
        : saveStatus === "unsaved"
          ? "Unsaved changes"
          : saveStatus === "saving"
            ? "Saving..."
            : saveStatus === "error"
              ? retryAfterUntil > Date.now()
                ? "Please wait before trying to save again."
                : "Could not save. Retry to try again."
              : saveStatus === "saved"
                ? lastSavedLabel || "Saved"
                : "Draft ready";

  useEffect(() => {
    if (resumeLoadState !== "ready" || !BACKEND_RESUME_URL) return undefined;
    setSaveStatus((status) => {
      if (status === "saving" || (status === "error" && retryAfterUntil > Date.now())) return status;
      return resumeSnapshot === lastSavedSnapshotRef.current
        ? hasPreviousData ? "saved" : "ready"
        : "unsaved";
    });
    return undefined;
  }, [resumeSnapshot, resumeLoadState, hasPreviousData, retryAfterUntil]);

  const updateEducationField = (index, field, value) => {
    const copy = [...education];
    copy[index] = { ...copy[index], [field]: value };
    setEducation(copy);
  };

  const isOtherDegree = (index, degree) =>
    otherDegreeRows.has(index) || (hasValue(degree) && !DEGREE_OPTIONS.includes(degree));

  const handleDegreeChoice = (index, value) => {
    if (value === "Other") {
      updateEducationField(index, "degree", "");
      setOtherDegreeRows((rows) => new Set(rows).add(index));
      return;
    }

    setOtherDegreeRows((rows) => {
      const nextRows = new Set(rows);
      nextRows.delete(index);
      return nextRows;
    });
    updateEducationField(index, "degree", value);
  };

  const handleRemoveEducation = (index) => {
    removeEducation(index);
    setOtherDegreeRows((rows) => new Set(
      [...rows]
        .filter((row) => row !== index)
        .map((row) => row > index ? row - 1 : row)
    ));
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

  const personalFieldErrors = {
    name: personalFieldError("name"),
    email: personalFieldError("email"),
    phone: personalFieldError("phone"),
    address: personalFieldError("address"),
    linkedinLink: personalFieldError("linkedinLink"),
    githubLink: personalFieldError("githubLink"),
    summary: personalFieldError("summary"),
  };

  return (
    <div className="resume-builder-container">
      <div className="resume-save-bar">
        <span className={"resume-save-status is-" + saveStatus} role="status" aria-live="polite">
          {saveStatusMessage}
        </span>
        {saveStatus === "error" && resumeLoadState !== "error" && (
          <button
            className="resume-retry-button"
            type="button"
            onClick={handleRetrySave}
            disabled={retryAfterUntil > Date.now() || saveStatus === "saving"}
          >
            Retry
          </button>
        )}
        <button
          className="resume-save-button"
          type="button"
          onClick={() => saveToBackend()}
          disabled={resumeLoadState === "loading" || saveStatus === "saving" || retryAfterUntil > Date.now()}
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
          const isComplete = isResumeStepComplete(index, resumeDataRef.current, skippedSteps, selectedTemplateId);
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
          <strong>
            {activeStep === 0
              ? "Correct the highlighted fields before continuing."
              : "Complete this step before continuing:"}
          </strong>
          {activeStep !== 0 && <ul>{stepErrors.map((error) => <li key={error}>{error}</li>)}</ul>}
        </div>
      )}

      <fieldset className="resume-step-fieldset" disabled={resumeLoadState === "loading"}>
      {/* PERSONAL INFO */}
      <section hidden={activeStep !== 0}>
        <h3>Personal Information</h3>
        <p className="resume-required-hint">All fields are required.</p>
        <div className="input-group">
          <div className="resume-field">
            <input
              required
              placeholder="Full Name"
              value={personalInfo.name}
              aria-invalid={Boolean(personalFieldErrors.name)}
              aria-describedby={personalFieldErrors.name ? "resume-name-error" : undefined}
              onChange={(e) => setPersonalInfo({ ...personalInfo, name: sanitizeResumeName(e.target.value) })}
              onBlur={() => {
                setPersonalInfo((info) => ({ ...info, name: sanitizeResumeName(info.name).trim() }));
                touchPersonalField("name");
              }}
            />
            {personalFieldErrors.name && <small id="resume-name-error" className="resume-field-error">{personalFieldErrors.name}</small>}
          </div>
          <div className="resume-field">
            <input
              required
              type="email"
              placeholder="Email"
              value={personalInfo.email}
              aria-invalid={Boolean(personalFieldErrors.email)}
              aria-describedby={personalFieldErrors.email ? "resume-email-error" : undefined}
              onChange={(e) => setPersonalInfo({ ...personalInfo, email: e.target.value })}
              onBlur={() => {
                setPersonalInfo((info) => ({ ...info, email: String(info.email || "").trim() }));
                touchPersonalField("email");
              }}
            />
            {personalFieldErrors.email && <small id="resume-email-error" className="resume-field-error">{personalFieldErrors.email}</small>}
          </div>
          <div className="resume-field">
            <input
              required
              type="tel"
              inputMode="numeric"
              maxLength={15}
              placeholder="Phone"
              value={personalInfo.phone}
              aria-invalid={Boolean(personalFieldErrors.phone)}
              aria-describedby={personalFieldErrors.phone ? "resume-phone-error" : undefined}
              onChange={(e) => setPersonalInfo({ ...personalInfo, phone: e.target.value.replace(/\D/g, "") })}
              onBlur={() => {
                setPersonalInfo((info) => ({ ...info, phone: String(info.phone || "").replace(/\D/g, "") }));
                touchPersonalField("phone");
              }}
            />
            {personalFieldErrors.phone && <small id="resume-phone-error" className="resume-field-error">{personalFieldErrors.phone}</small>}
          </div>
          <div className="resume-field">
            <input
              required
              placeholder="Address / Location"
              value={personalInfo.address}
              aria-invalid={Boolean(personalFieldErrors.address)}
              aria-describedby={personalFieldErrors.address ? "resume-address-error" : undefined}
              onChange={(e) => setPersonalInfo({ ...personalInfo, address: e.target.value })}
              onBlur={() => {
                setPersonalInfo((info) => ({ ...info, address: String(info.address || "").trim() }));
                touchPersonalField("address");
              }}
            />
            {personalFieldErrors.address && <small id="resume-address-error" className="resume-field-error">{personalFieldErrors.address}</small>}
          </div>
          <div className="resume-field">
            <input
              required
              placeholder="LinkedIn Link"
              value={personalInfo.linkedinLink || ""}
              aria-invalid={Boolean(personalFieldErrors.linkedinLink)}
              aria-describedby={personalFieldErrors.linkedinLink ? "resume-linkedin-error" : undefined}
              onChange={(e) => setPersonalInfo({ ...personalInfo, linkedinLink: e.target.value })}
              onBlur={() => {
                setPersonalInfo((info) => ({ ...info, linkedinLink: String(info.linkedinLink || "").trim() }));
                touchPersonalField("linkedinLink");
              }}
            />
            {personalFieldErrors.linkedinLink && <small id="resume-linkedin-error" className="resume-field-error">{personalFieldErrors.linkedinLink}</small>}
          </div>
          <div className="resume-field">
            <input
              required
              placeholder="GitHub Link"
              value={personalInfo.githubLink || ""}
              aria-invalid={Boolean(personalFieldErrors.githubLink)}
              aria-describedby={personalFieldErrors.githubLink ? "resume-github-error" : undefined}
              onChange={(e) => setPersonalInfo({ ...personalInfo, githubLink: e.target.value })}
              onBlur={() => {
                setPersonalInfo((info) => ({ ...info, githubLink: String(info.githubLink || "").trim() }));
                touchPersonalField("githubLink");
              }}
            />
            {personalFieldErrors.githubLink && <small id="resume-github-error" className="resume-field-error">{personalFieldErrors.githubLink}</small>}
          </div>
          <div className="resume-field resume-field-wide">
            <textarea
              required
              placeholder="Professional Summary"
              value={personalInfo.summary}
              aria-invalid={Boolean(personalFieldErrors.summary)}
              aria-describedby={personalFieldErrors.summary ? "resume-summary-error" : undefined}
              onChange={(e) => setPersonalInfo({ ...personalInfo, summary: e.target.value })}
              onBlur={() => {
                setPersonalInfo((info) => ({ ...info, summary: String(info.summary || "").trim() }));
                touchPersonalField("summary");
              }}
            />
            {personalFieldErrors.summary && <small id="resume-summary-error" className="resume-field-error">{personalFieldErrors.summary}</small>}
          </div>
        </div>
      </section>

      {/* EDUCATION */}
      <section hidden={activeStep !== 1}>
        <h3>Education</h3>
        {education.map((edu, i) => (
          <div key={i} className="input-group education-input-group">
            <input
              placeholder="School"
              value={edu.school}
              onChange={(e) => updateEducationField(i, "school", capitalizeResumeWords(e.target.value))}
              onBlur={(e) => updateEducationField(i, "school", capitalizeResumeWords(e.target.value.trim()))}
            />
            {isOtherDegree(i, edu.degree) ? (
              <FormControl className="resume-degree-control" fullWidth>
                <OutlinedInput
                  value={edu.degree}
                  placeholder="Enter your degree"
                  inputProps={{ "aria-label": `Enter degree for education ${i + 1}` }}
                  onChange={(e) => updateEducationField(i, "degree", e.target.value)}
                  onBlur={(e) => updateEducationField(i, "degree", e.target.value.trim())}
                  endAdornment={(
                    <InputAdornment position="end">
                      <IconButton
                        className="resume-degree-mode-toggle"
                        type="button"
                        aria-label="Choose a degree from the list"
                        title="Choose from degree list"
                        onClick={() => handleDegreeChoice(i, "")}
                      >
                        <FiChevronDown aria-hidden="true" />
                      </IconButton>
                    </InputAdornment>
                  )}
                />
              </FormControl>
            ) : (
              <FormControl className="resume-degree-control" fullWidth>
                <Select
                  value={edu.degree}
                  displayEmpty
                  inputProps={{ "aria-label": `Degree for education ${i + 1}` }}
                  IconComponent={FiChevronDown}
                  MenuProps={{ PaperProps: { className: "resume-degree-menu" } }}
                  onChange={(e) => handleDegreeChoice(i, e.target.value)}
                  renderValue={(value) => value || <span className="resume-degree-placeholder">Select degree</span>}
                >
                  <MenuItem value="" disabled>Select degree</MenuItem>
                  {DEGREE_OPTIONS.map((degree) => <MenuItem key={degree} value={degree}>{degree}</MenuItem>)}
                  <MenuItem value="Other">Other</MenuItem>
                </Select>
              </FormControl>
            )}
            <div className="resume-date-field">
              <MonthYearPicker
                id={`education-start-${i}`}
                placeholder="Start month/year"
                value={edu.startYear || ""}
                maxValue={edu.endYear || ""}
                onChange={(value) => updateEducationField(i, "startYear", value)}
              />
            </div>
            <div className="resume-date-field">
              <MonthYearPicker
                id={`education-end-${i}`}
                placeholder="End month/year"
                value={edu.endYear || ""}
                minValue={edu.startYear || ""}
                invalid={isDateRangeInvalid(edu.startYear, edu.endYear)}
                onChange={(value) => updateEducationField(i, "endYear", value)}
              />
              {isDateRangeInvalid(edu.startYear, edu.endYear) && (
                <small id={`education-end-${i}-error`} className="resume-field-error" role="alert">
                  End date must be on or after the start date.
                </small>
              )}
            </div>
            <button className="delete-btn" onClick={() => handleRemoveEducation(i)}>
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
          <div key={i} className="input-group experience-input-group">
            <input
              placeholder="Company"
              value={exp.company}
              onChange={(e) => updateExperienceField(i, "company", e.target.value)}
              onBlur={(e) => updateExperienceField(i, "company", e.target.value.trim())}
            />
            <input
              placeholder="Position"
              value={exp.position}
              onChange={(e) => updateExperienceField(i, "position", e.target.value)}
              onBlur={(e) => updateExperienceField(i, "position", e.target.value.trim())}
            />
            <div className="resume-date-field">
              <MonthYearPicker
                id={`experience-start-${i}`}
                placeholder="Start month/year"
                value={exp.startMonthYear || ""}
                maxValue={exp.endMonthYear || ""}
                onChange={(value) => updateExperienceDate(i, "startMonthYear", value)}
              />
            </div>
            <div className="resume-date-field">
              <MonthYearPicker
                id={`experience-end-${i}`}
                placeholder={exp.currentlyWorking ? "Present" : "End month/year"}
                ariaLabel="End month/year"
                value={exp.endMonthYear || ""}
                minValue={exp.startMonthYear || ""}
                invalid={!exp.currentlyWorking && isDateRangeInvalid(exp.startMonthYear, exp.endMonthYear)}
                disabled={Boolean(exp.currentlyWorking)}
                onChange={(value) => updateExperienceDate(i, "endMonthYear", value)}
              />
              {!exp.currentlyWorking && isDateRangeInvalid(exp.startMonthYear, exp.endMonthYear) && (
                <small id={`experience-end-${i}-error`} className="resume-field-error" role="alert">
                  End date must be on or after the start date.
                </small>
              )}
            </div>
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
              onBlur={(e) => updateExperienceField(i, "description", e.target.value.trim())}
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
              onBlur={(e) => updateSkill(i, e.target.value.trim())}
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
        {projects.map((proj, i) => {
          const liveLinkKey = `${i}-liveLink`;
          const otherLinkKey = `${i}-otherLink`;
          const liveLinkError = getProjectWebLinkError(proj.liveLink);
          const otherLinkError = getProjectWebLinkError(proj.otherLink);
          const showLiveLinkError = Boolean(liveLinkError && (touchedProjectLinks[liveLinkKey] || (activeStep === 4 && stepErrors.length > 0)));
          const showOtherLinkError = Boolean(otherLinkError && (touchedProjectLinks[otherLinkKey] || (activeStep === 4 && stepErrors.length > 0)));

          return (
          <div key={i} className="input-group project-input-group">
            <input
              placeholder="Project Title"
              value={proj.title}
              onChange={(e) => updateProjectField(i, "title", e.target.value)}
              onBlur={(e) => updateProjectField(i, "title", e.target.value.trim())}
            />
            <textarea
              placeholder="Description"
              value={proj.description}
              onChange={(e) => updateProjectField(i, "description", e.target.value)}
              onBlur={(e) => updateProjectField(i, "description", e.target.value.trim())}
            />
            <input
              placeholder="GitHub Link"
              value={proj.githubLink}
              onChange={(e) => updateProjectField(i, "githubLink", e.target.value)}
              onBlur={(e) => updateProjectField(i, "githubLink", e.target.value.trim())}
            />
            <div className="resume-field">
              <input
                type="url"
                placeholder="Live Link"
                value={proj.liveLink}
                aria-invalid={showLiveLinkError}
                aria-describedby={showLiveLinkError ? `project-live-link-error-${i}` : undefined}
                onChange={(e) => updateProjectField(i, "liveLink", e.target.value)}
                onBlur={(e) => {
                  updateProjectField(i, "liveLink", e.target.value.trim());
                  setTouchedProjectLinks((touched) => ({ ...touched, [liveLinkKey]: true }));
                }}
              />
              {showLiveLinkError && <small id={`project-live-link-error-${i}`} className="resume-field-error">{liveLinkError}</small>}
            </div>
            <div className="resume-field">
              <input
                type="url"
                placeholder="Other/Social Link (optional)"
                value={proj.otherLink}
                aria-invalid={showOtherLinkError}
                aria-describedby={showOtherLinkError ? `project-other-link-error-${i}` : undefined}
                onChange={(e) => updateProjectField(i, "otherLink", e.target.value)}
                onBlur={(e) => {
                  updateProjectField(i, "otherLink", e.target.value.trim());
                  setTouchedProjectLinks((touched) => ({ ...touched, [otherLinkKey]: true }));
                }}
              />
              {showOtherLinkError && <small id={`project-other-link-error-${i}`} className="resume-field-error">{otherLinkError}</small>}
            </div>
            <button className="delete-btn" onClick={() => {
              removeProject(i);
              setTouchedProjectLinks({});
            }}>
              Delete
            </button>
          </div>
          );
        })}
        <button className="add-btn" type="button" onClick={addProject} aria-label="Add project" title="Add project">
          +
        </button>
      </section>
      </fieldset>

      <div hidden={activeStep !== TEMPLATE_STEP_INDEX}>
        <TemplateChooser
          resumeData={resumeData}
          selectedTemplateId={selectedTemplateId}
          accentColor={accentColor}
          onAccentColorChange={setAccentColor}
          onSelect={(templateId) => {
            setSelectedTemplateId(templateId);
            setStepErrors([]);
          }}
        />
      </div>

      {activeStep > 0 &&
        activeStep < TEMPLATE_STEP_INDEX &&
        !stepHasContent(activeStep, resumeDataRef.current) && (
          <p className="resume-step-hint">Optional section. Choose Next to continue without adding details.</p>
        )}

      <div className="resume-review-step" hidden={activeStep !== REVIEW_STEP_INDEX}>
        <div id="resume-preview" className="resume-preview" ref={resumeRef}>
          <ResumeDocument
            templateId={selectedTemplateId || RESUME_TEMPLATES[0].id}
            resumeData={resumeData}
            accentColor={accentColor}
          />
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
        {activeStep < REVIEW_STEP_INDEX && (
          <button
            className="resume-continue-button"
            type="button"
            onClick={handleContinue}
            disabled={resumeLoadState === "loading"}
          >
            Next
          </button>
        )}
        {activeStep === REVIEW_STEP_INDEX && (
          <button
            className="pdf-btn"
            type="button"
            onClick={handleSaveAndPrint}
            disabled={saveStatus === "saving" || resumeLoadState === "loading" || retryAfterUntil > Date.now()}
          >
            Download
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
            <button
              className="resume-unsaved-close"
              type="button"
              aria-label="Close unsaved changes dialog"
              title="Keep editing"
              onClick={dismissUnsavedPrompt}
            >
              <span aria-hidden="true">×</span>
            </button>
            <h2 id="resume-unsaved-title">Unsaved changes</h2>
            <p id="resume-unsaved-description">
              You have unsaved changes. Save them before continuing, or quit and discard them.
            </p>
            {saveStatus === "error" && (
              <p className="resume-unsaved-error" role="status">
                {retryAfterUntil > Date.now()
                  ? "The server asked us to wait before trying that save again."
                  : "The latest save didn’t complete. You can try again."}
              </p>
            )}
            <div className="resume-unsaved-actions">
              <button
                className="resume-unsaved-save"
                type="button"
                onClick={saveBeforeNavigation}
                disabled={saveStatus === "saving" || resumeLoadState === "loading" || retryAfterUntil > Date.now()}
              >
                {saveStatus === "saving" ? "Saving…" : "Save changes"}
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
                disabled={saveStatus === "saving"}
              >
                Quit without saving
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
