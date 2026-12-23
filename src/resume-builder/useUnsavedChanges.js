import { useCallback, useEffect, useRef } from "react";
import { useBuilderContext } from "../context/BuilderContext";
import { EMPTY_RESUME_SNAPSHOT, getPersistableResumeData, normalizeResumeData } from "./model";
import {
  DEFAULT_RESUME_ACCENT_COLOR,
  isResumeAccentColor,
  isResumeTemplateId,
} from "../resume-templates/registry";

const useUnsavedChanges = ({
  registerNavigationGuard,
  isResumeDirtyRef,
  isResumeDirty,
  hasPreviousData,
  resumeDataRef,
  resumeSnapshotRef,
  lastSavedSnapshotRef,
  resumeSaveInFlightRef,
  saveToBackend,
  requestedTemplateId,
  setSaveStatus,
  setPersonalInfo,
  setEducation,
  setExperience,
  setProjects,
  setSkills,
  setSelectedTemplateId,
  setAccentColor,
}) => {
  const { unsavedPromptOpen, setUnsavedPromptOpen } = useBuilderContext();
  const pendingNavigationRef = useRef(null);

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
  }, [isResumeDirtyRef]);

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
  }, [registerNavigationGuard, requestGuardedNavigation, isResumeDirtyRef]);

  useEffect(() => {
    if (unsavedPromptOpen && !isResumeDirty) finishPendingNavigation();
  }, [unsavedPromptOpen, isResumeDirty, finishPendingNavigation]);

  return {
    unsavedPromptOpen,
    requestGuardedNavigation,
    dismissUnsavedPrompt,
    leaveWithoutSaving,
    saveBeforeNavigation,
  };
};

export default useUnsavedChanges;