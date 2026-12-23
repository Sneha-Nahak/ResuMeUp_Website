import { isResumeTemplateId } from "../resume-templates/registry";
import {
  EMPTY_PERSONAL_INFO,
  RESUME_FIELD_LABELS,
  RESUME_STEPS,
  REVIEW_STEP_INDEX,
  TEMPLATE_STEP_INDEX,
  hasValue,
  isDateRangeInvalid,
  isValidMonthYear,
  stepHasContent,
} from "./model";

export const parseResumeUrl = (value) => {
  if (!hasValue(value)) return null;
  try {
    return new URL(String(value).trim());
  } catch {
    return null;
  }
};

export const isValidResumeName = (value) =>
  /^\p{Lu}[\p{L}\p{M}]*(?: \p{Lu}[\p{L}\p{M}]*)*$/u.test(String(value ?? "").trim());

export const isValidResumePhone = (value) => /^\d{7,15}$/.test(String(value ?? "").trim());

export const isValidResumeEmail = (value) =>
  /^[^\s@]+@(?:[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?\.)+[A-Za-z]{2,63}$/.test(String(value ?? "").trim());

export const isValidWebUrl = (value) => {
  if (!hasValue(value)) return true;
  const url = parseResumeUrl(value);
  return Boolean(url && ["http:", "https:"].includes(url.protocol) && url.hostname);
};

export const getProjectWebLinkError = (value) =>
  hasValue(value) && !isValidWebUrl(value)
    ? "Enter a valid URL beginning with http:// or https://."
    : "";

export const isValidLinkedInUrl = (value) => {
  if (!hasValue(value)) return true;
  const url = parseResumeUrl(value);
  return Boolean(url && ["http:", "https:"].includes(url.protocol) && /(^|\.)linkedin\.com$/i.test(url.hostname));
};

export const isValidGitHubUrl = (value) => {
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

export const getPersonalInfoFieldError = (field, personalInfo, showRequired = false) => {
  const value = String(personalInfo?.[field] ?? "").trim();

  if (!value && showRequired) return PERSONAL_INFO_REQUIRED_MESSAGES[field] || "";
  if (field === "name") {
    return isValidResumeName(value)
      ? ""
      : "Use letters and spaces only, and capitalize the first letter of each word.";
  }
  if (field === "email") return isValidResumeEmail(value) ? "" : "Enter a valid email address.";
  if (field === "phone") return isValidResumePhone(value) ? "" : "Enter 7 to 15 digits only.";
  if (field === "linkedinLink" && !isValidLinkedInUrl(value)) {
    return "Enter a valid LinkedIn URL from linkedin.com.";
  }
  if (field === "githubLink" && !isValidGitHubUrl(value)) {
    return "Enter a valid GitHub URL from github.com or github.io.";
  }
  return "";
};

export const validateResumeStep = (step, data, templateId = "") => {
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
    if (step === 2 && !entry.currentlyWorking && !hasValue(entry.endMonthYear)) missing.push("endMonthYear");
    if (missing.length) {
      rowErrors.push(`${spec.label} ${index + 1}: complete ${missing.map((field) => RESUME_FIELD_LABELS[field] || field).join(", ")}.`);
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

export const isResumeStepComplete = (step, data, skippedSteps, templateId) => {
  if (step === REVIEW_STEP_INDEX) {
    return RESUME_STEPS.slice(0, REVIEW_STEP_INDEX).every((_, index) =>
      isResumeStepComplete(index, data, skippedSteps, templateId)
    );
  }
  if (step === TEMPLATE_STEP_INDEX) return isResumeTemplateId(templateId);
  if (validateResumeStep(step, data, templateId).length) return false;
  return step === 0 || stepHasContent(step, data) || skippedSteps.has(step);
};
