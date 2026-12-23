import { useState } from "react";
import { buildExperienceDuration, DEGREE_OPTIONS, hasValue } from "./model";

const useSectionHandlers = ({
  education,
  setEducation,
  removeEducation,
  experience,
  setExperience,
  projects,
  setProjects,
  skills,
  setSkills,
}) => {
  const [otherDegreeRows, setOtherDegreeRows] = useState(() => new Set());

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
      [...rows].filter((row) => row !== index).map((row) => row > index ? row - 1 : row)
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

  return {
    updateEducationField,
    isOtherDegree,
    handleDegreeChoice,
    handleRemoveEducation,
    updateExperienceField,
    updateExperienceDate,
    updateProjectField,
    updateSkill,
  };
};

export default useSectionHandlers;