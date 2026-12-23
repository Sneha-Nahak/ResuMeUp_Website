import { useContext, useRef } from "react";
import { useSearchParams } from "react-router-dom";

import { ResumeContext } from "../context/ResumeContext";
import { BuilderProvider } from "../context/BuilderContext";
import ResumeBuilderStepper from "../components/ResumeBuilderStepper";
import { MonthYearPickerStyles } from "../components/MonthYearPicker";
import {
  EducationStep,
  ExperienceStep,
  PersonalInformationStep,
  ProjectsStep,
  ResumeSaveBar,
  ResumeStepNavigation,
  SkillsStep,
  UnsavedChangesDialog,
} from "../components/resume-builder";
import {
  RESUME_STEPS,
  REVIEW_STEP_INDEX,
  TEMPLATE_STEP_INDEX,
  getPersistableResumeData,
  stepHasContent,
} from "../resume-builder/model";
import { isResumeStepComplete } from "../resume-builder/validation";
import useResumePersistence from "../resume-builder/useResumePersistence";
import ResumePreviewPanel from "../components/ResumePreviewPanel";
import TemplateChooser from "../components/TemplateChooser";
import { RESUME_TEMPLATES } from "../resume-templates/registry";
import useSectionHandlers from "../resume-builder/useSectionHandlers";
import useSaveActions from "../resume-builder/useSaveActions";
import useStepNavigation from "../resume-builder/useStepNavigation";
import useUnsavedChanges from "../resume-builder/useUnsavedChanges";
import "../styles/resume-builder-fields.css";
import "../styles/resume-builder-workflow.css";

const ResumeBuilderContent = ({ registerNavigationGuard }) => {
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
  const resumeData = {
    personalInfo,
    education,
    experience,
    projects,
    skills,
    templateId: selectedTemplateId,
    accentColor,
  };
  const resumeSnapshot = JSON.stringify(getPersistableResumeData(resumeData));
  const resumeDataRef = useRef(resumeData);
  resumeDataRef.current = resumeData;

  const {
    hasPreviousData,
    resumeLoadState,
    saveStatus,
    setSaveStatus,
    lastSavedAt,
    retryAfterUntil,
    resumeSnapshotRef,
    lastSavedSnapshotRef,
    resumeSaveInFlightRef,
    isResumeDirty,
    isResumeDirtyRef,
    saveToBackend,
  } = useResumePersistence({
    requestedTemplateId,
    resumeDataRef,
    resumeSnapshot,
    setPersonalInfo,
    setEducation,
    setExperience,
    setProjects,
    setSkills,
    setSelectedTemplateId,
    setAccentColor,
  });

  const unsavedChanges = useUnsavedChanges({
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
  });
  const {
    unsavedPromptOpen,
    requestGuardedNavigation,
    dismissUnsavedPrompt,
    leaveWithoutSaving,
    saveBeforeNavigation,
  } = unsavedChanges;

  const navigation = useStepNavigation({
    resumeDataRef,
    selectedTemplateId,
    requestGuardedNavigation,
  });
  const {
    activeStep,
    setActiveStep,
    maxUnlockedStep,
    skippedSteps,
    stepErrors,
    setStepErrors,
    contactFieldsValidated,
    setContactFieldsValidated,
    handleContinue,
    handleSelectStep,
    handleBack,
  } = navigation;

  const sectionHandlers = useSectionHandlers({
    education,
    setEducation,
    removeEducation,
    experience,
    setExperience,
    projects,
    setProjects,
    skills,
    setSkills,
  });
  const {
    updateEducationField,
    isOtherDegree,
    handleDegreeChoice,
    handleRemoveEducation,
    updateExperienceField,
    updateExperienceDate,
    updateProjectField,
    updateSkill,
  } = sectionHandlers;

  const saveActions = useSaveActions({
    resumeRef,
    resumeDataRef,
    selectedTemplateId,
    saveToBackend,
    resumeLoadState,
    saveStatus,
    lastSavedAt,
    retryAfterUntil,
    setContactFieldsValidated,
    setActiveStep,
    setStepErrors,
    requestGuardedNavigation,
  });
  const { handleSaveAndPrint, handleRetrySave, saveStatusMessage } = saveActions;
  const handleLeaveWithoutSaving = () => {
    setStepErrors([]);
    leaveWithoutSaving();
  };
  return (
    <div className="resume-builder-container">
      <MonthYearPickerStyles />
      <ResumeSaveBar
        saveStatus={saveStatus}
        saveStatusMessage={saveStatusMessage}
        resumeLoadState={resumeLoadState}
        retryAfterUntil={retryAfterUntil}
        onRetry={handleRetrySave}
        onSave={() => saveToBackend()}
      />

      <div className="resume-workflow">
        <ResumeBuilderStepper
          steps={RESUME_STEPS}
          activeStep={activeStep}
          maxUnlockedStep={maxUnlockedStep}
          isStepComplete={(step) => isResumeStepComplete(step, resumeDataRef.current, skippedSteps, selectedTemplateId)}
          isLoading={resumeLoadState === "loading"}
          onStepSelect={handleSelectStep}
        />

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
            <PersonalInformationStep
              active={activeStep === 0}
              personalInfo={personalInfo}
              setPersonalInfo={setPersonalInfo}
              showValidation={contactFieldsValidated}
            />
            <EducationStep
              active={activeStep === 1}
              education={education}
              onUpdateField={updateEducationField}
              isOtherDegree={isOtherDegree}
              onDegreeChoice={handleDegreeChoice}
              onRemove={handleRemoveEducation}
              onAdd={addEducation}
            />
            <ExperienceStep
              active={activeStep === 2}
              experience={experience}
              onUpdateField={updateExperienceField}
              onUpdateDate={updateExperienceDate}
              onRemove={removeExperience}
              onAdd={addExperience}
            />
            <SkillsStep
              active={activeStep === 3}
              skills={skills}
              onUpdate={updateSkill}
              onRemove={removeSkill}
              onAdd={addSkill}
            />
            <ProjectsStep
              active={activeStep === 4}
              projects={projects}
              stepHasErrors={stepErrors.length > 0}
              onUpdateField={updateProjectField}
              onRemove={removeProject}
              onAdd={addProject}
            />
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

          {activeStep > 0 && activeStep < TEMPLATE_STEP_INDEX && !stepHasContent(activeStep, resumeDataRef.current) && (
            <p className="resume-step-hint">Optional section. Choose Next to continue without adding details.</p>
          )}

          <div className="resume-review-step" hidden={activeStep !== REVIEW_STEP_INDEX}>
            <ResumePreviewPanel
              mode="document"
              id="resume-preview"
              previewRef={resumeRef}
              templateId={selectedTemplateId || RESUME_TEMPLATES[0].id}
              resumeData={resumeData}
              accentColor={accentColor}
            />
          </div>

          <ResumeStepNavigation
            activeStep={activeStep}
            reviewStepIndex={REVIEW_STEP_INDEX}
            resumeLoadState={resumeLoadState}
            saveStatus={saveStatus}
            retryAfterUntil={retryAfterUntil}
            onBack={handleBack}
            onContinue={handleContinue}
            onSaveAndPrint={handleSaveAndPrint}
          />
        </div>
      </div>

      <UnsavedChangesDialog
        open={unsavedPromptOpen}
        saveStatus={saveStatus}
        resumeLoadState={resumeLoadState}
        retryAfterUntil={retryAfterUntil}
        onDismiss={dismissUnsavedPrompt}
        onSave={saveBeforeNavigation}
        onLeave={handleLeaveWithoutSaving}
      />
    </div>
  );
};

const ResumeBuilder = (props) => (
  <BuilderProvider>
    <ResumeBuilderContent {...props} />
  </BuilderProvider>
);
export default ResumeBuilder;
