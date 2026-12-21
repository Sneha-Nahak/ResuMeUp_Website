import { createContext, useContext, useEffect, useState } from "react";
import { UserContext } from "./UserContext";
import { DEFAULT_RESUME_ACCENT_COLOR, isResumeAccentColor } from "../resume-templates/registry";

export const ResumeContext = createContext();

const ResumeStateProvider = ({ children, accountKey }) => {
  const templateStorageKey = "resume-template:" + accountKey;
  const accentStorageKey = "resume-accent:" + accountKey;
  const [selectedTemplateId, setSelectedTemplateId] = useState(() => {
    try {
      return localStorage.getItem(templateStorageKey) || "";
    } catch {
      return "";
    }
  });

  useEffect(() => {
    try {
      if (selectedTemplateId) localStorage.setItem(templateStorageKey, selectedTemplateId);
      else localStorage.removeItem(templateStorageKey);
    } catch {
      // Keep the builder usable when browser storage is unavailable.
    }
  }, [selectedTemplateId, templateStorageKey]);
  const [accentColor, setAccentColor] = useState(() => {
    try {
      const savedColor = localStorage.getItem(accentStorageKey);
      return isResumeAccentColor(savedColor) ? savedColor : DEFAULT_RESUME_ACCENT_COLOR;
    } catch {
      return DEFAULT_RESUME_ACCENT_COLOR;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(accentStorageKey, accentColor);
    } catch {
      // Keep the builder usable when browser storage is unavailable.
    }
  }, [accentColor, accentStorageKey]);

  // ----- PERSONAL INFO -----
  const [personalInfo, setPersonalInfo] = useState({
    name: "",
    email: "",
    phone: "",
    address: "",
    summary: "",
    linkedinLink: "",
    githubLink: "",
  });

  // ----- EDUCATION -----
  const [education, setEducation] = useState([
    { school: "", degree: "", startYear: "", endYear: "" },
  ]);

  const addEducation = () =>
    setEducation([...education, { school: "", degree: "", startYear: "", endYear: "" }]);
  const removeEducation = (index) =>
    setEducation(education.filter((_, i) => i !== index));

  // ----- EXPERIENCE -----
  const [experience, setExperience] = useState([
    { company: "", position: "", duration: "", description: "" },
  ]);

  const addExperience = () =>
    setExperience([
      ...experience,
      { company: "", position: "", duration: "", description: "" },
    ]);
  const removeExperience = (index) =>
    setExperience(experience.filter((_, i) => i !== index));

  // ----- PROJECTS -----
  const [projects, setProjects] = useState([
    { title: "", description: "", githubLink: "", liveLink: "", otherLink: "" },
  ]);

  const addProject = () =>
    setProjects([
      ...projects,
      { title: "", description: "", githubLink: "", liveLink: "", otherLink: "" },
    ]);
  const removeProject = (index) =>
    setProjects(projects.filter((_, i) => i !== index));

  // ----- SKILLS -----
  const [skills, setSkills] = useState([""]);

  const addSkill = () => setSkills([...skills, ""]);
  const removeSkill = (index) => setSkills(skills.filter((_, i) => i !== index));

  return (
    <ResumeContext.Provider
      value={{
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
      }}
    >
      {children}
    </ResumeContext.Provider>
  );
};

export const ResumeProvider = ({ children }) => {
  const { user } = useContext(UserContext);
  const accountKey = user?._id || user?.id ||
    (typeof user?.email === "string" ? user.email.trim().toLowerCase() : "") ||
    user?.token || "anonymous";

  return (
    <ResumeStateProvider key={accountKey} accountKey={accountKey}>
      {children}
    </ResumeStateProvider>
  );
};
