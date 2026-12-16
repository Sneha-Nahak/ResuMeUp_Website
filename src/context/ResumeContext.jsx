import { createContext, useContext, useState } from "react";
import { UserContext } from "./UserContext";

export const ResumeContext = createContext();

const ResumeStateProvider = ({ children }) => {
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
    <ResumeStateProvider key={accountKey}>
      {children}
    </ResumeStateProvider>
  );
};
