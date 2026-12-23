import {
  DEFAULT_RESUME_ACCENT_COLOR,
  isResumeAccentColor,
  isResumeTemplateId,
} from "../resume-templates/registry";

export const BACKEND_SAVE_URL = import.meta.env.VITE_BACKEND_API_URL;
export const BACKEND_RESUME_URL = BACKEND_SAVE_URL
  ? `${BACKEND_SAVE_URL.replace(/\/(?:save|fetch|autosave)\/?$/, "").replace(/\/+$/, "")}/`
  : "";
export const BACKEND_FETCH_URL = BACKEND_RESUME_URL;

const PROTECTED_RESUME_FIELDS = new Set(["_id", "user", "createdAt", "updatedAt"]);

export const stripProtectedResumeFields = (value) => {
  if (Array.isArray(value)) return value.map(stripProtectedResumeFields);
  if (!value || typeof value !== "object") return value;

  return Object.fromEntries(
    Object.entries(value)
      .filter(([field]) => !PROTECTED_RESUME_FIELDS.has(field))
      .map(([field, nestedValue]) => [field, stripProtectedResumeFields(nestedValue)])
  );
};

export const trimResumeStrings = (value) => {
  if (typeof value === "string") return value.trim();
  if (Array.isArray(value)) return value.map(trimResumeStrings);
  if (!value || typeof value !== "object") return value;

  return Object.fromEntries(
    Object.entries(value).map(([field, nestedValue]) => [field, trimResumeStrings(nestedValue)])
  );
};

export const getRetryAfterMs = (response) => {
  const retryAfter = response.headers.get("Retry-After");
  if (!retryAfter) return 0;

  const seconds = Number(retryAfter);
  if (Number.isFinite(seconds)) return Math.max(0, seconds * 1000);

  const retryAt = Date.parse(retryAfter);
  return Number.isNaN(retryAt) ? 0 : Math.max(0, retryAt - Date.now());
};

export const getSavedTimestamp = (updatedAt) => {
  const timestamp = Date.parse(updatedAt || "");
  return Number.isNaN(timestamp) ? Date.now() : timestamp;
};

export const formatLastSavedLabel = (timestamp) => {
  const savedAt = new Date(timestamp);
  if (Number.isNaN(savedAt.getTime())) return "";

  const now = new Date();
  const time = savedAt.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
  if (savedAt.toDateString() === now.toDateString()) return `Saved at ${time}`;

  const yesterday = new Date(now);
  yesterday.setDate(yesterday.getDate() - 1);
  if (savedAt.toDateString() === yesterday.toDateString()) return `Saved yesterday at ${time}`;

  const dateOptions = { month: "short", day: "numeric" };
  if (savedAt.getFullYear() !== now.getFullYear()) dateOptions.year = "numeric";
  return `Saved on ${savedAt.toLocaleDateString([], dateOptions)} at ${time}`;
};

export const RESUME_STEPS = [
  { label: "Contact" },
  { label: "Education" },
  { label: "Experience" },
  { label: "Skills" },
  { label: "Projects" },
  { label: "Template" },
  { label: "Review" },
];
export const TEMPLATE_STEP_INDEX = RESUME_STEPS.findIndex((step) => step.label === "Template");
export const REVIEW_STEP_INDEX = RESUME_STEPS.findIndex((step) => step.label === "Review");

export const DEGREE_OPTIONS = [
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

export const EMPTY_PERSONAL_INFO = {
  name: "",
  email: "",
  phone: "",
  address: "",
  summary: "",
  linkedinLink: "",
  githubLink: "",
};

export const RESUME_FIELD_LABELS = {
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

export const hasValue = (value) => typeof value === "boolean"
  ? value
  : String(value ?? "").trim().length > 0;

export const isValidMonthYear = (value) => /^\d{4}-(0[1-9]|1[0-2])$/.test(String(value ?? ""));

export const isDateRangeInvalid = (startDate, endDate) =>
  hasValue(startDate) && hasValue(endDate) &&
  isValidMonthYear(startDate) && isValidMonthYear(endDate) &&
  startDate > endDate;

export const sanitizeResumeName = (value) =>
  String(value ?? "")
    .replace(/[^\p{L}\p{M}\s]/gu, "")
    .replace(/\s+/g, " ")
    .replace(/(^| )(\p{L})/gu, (_, space, letter) => `${space}${letter.toLocaleUpperCase()}`);

export const capitalizeResumeWords = (value) =>
  String(value ?? "").replace(/(^|\s)(\p{L})/gu, (_, whitespace, letter) =>
    `${whitespace}${letter.toLocaleUpperCase()}`
  );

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

export const buildExperienceDuration = ({ startMonthYear, endMonthYear, currentlyWorking }) => {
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
      if (monthIndex >= 0) dates.push(`${match[2]}-${String(monthIndex + 1).padStart(2, "0")}`);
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

export const normalizeResumeData = (data = {}) => trimResumeStrings({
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
  projects: Array.isArray(data.projects)
    ? data.projects.filter((entry) => ["title", "description", "githubLink", "liveLink", "otherLink"].some((field) => hasValue(entry[field])))
    : [],
  skills: Array.isArray(data.skills) ? data.skills.filter(hasValue) : [],
});

const hasAnyFieldValue = (entry, fields) => fields.some((field) => hasValue(entry?.[field]));

export const getPersistableResumeData = (data) => ({
  templateId: isResumeTemplateId(data.templateId) ? data.templateId : "",
  accentColor: isResumeAccentColor(data.accentColor) ? data.accentColor : DEFAULT_RESUME_ACCENT_COLOR,
  personalInfo: trimResumeStrings(stripProtectedResumeFields(data.personalInfo || EMPTY_PERSONAL_INFO)),
  education: (data.education || [])
    .filter((entry) => hasAnyFieldValue(entry, ["school", "degree", "startYear", "endYear", "year"]))
    .map((entry) => trimResumeStrings(stripProtectedResumeFields(entry))),
  experience: (data.experience || [])
    .filter((entry) => hasAnyFieldValue(entry, ["company", "position", "duration", "startMonthYear", "endMonthYear", "description"]))
    .map((entry) => trimResumeStrings(stripProtectedResumeFields(entry))),
  projects: (data.projects || [])
    .filter((entry) => hasAnyFieldValue(entry, ["title", "description", "githubLink", "liveLink", "otherLink"]))
    .map((entry) => trimResumeStrings(stripProtectedResumeFields(entry))),
  skills: trimResumeStrings((data.skills || []).filter(hasValue)),
});

export const hasResumeContent = (data) =>
  Object.values(data.personalInfo).some(hasValue) ||
  data.education.length > 0 ||
  data.experience.length > 0 ||
  data.projects.length > 0 ||
  data.skills.length > 0;

export const EMPTY_RESUME_SNAPSHOT = JSON.stringify(getPersistableResumeData({
  personalInfo: EMPTY_PERSONAL_INFO,
  education: [{ school: "", degree: "", startYear: "", endYear: "" }],
  experience: [{ company: "", position: "", duration: "", description: "" }],
  projects: [{ title: "", description: "", githubLink: "", liveLink: "", otherLink: "" }],
  skills: [""],
}));

export const stepHasContent = (step, data) => {
  const keys = { 1: "education", 2: "experience", 3: "skills", 4: "projects" };
  const entries = data[keys[step]] || [];
  return entries.some((entry) =>
    typeof entry === "string"
      ? hasValue(entry)
      : Object.values(entry).some(hasValue)
  );
};
