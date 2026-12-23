import { useReactToPrint } from "react-to-print";
import { formatLastSavedLabel, RESUME_STEPS } from "./model";
import { validateResumeStep } from "./validation";

const useSaveActions = ({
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
}) => {
  const triggerPrint = useReactToPrint({
    contentRef: resumeRef,
    documentTitle: "My_Resume",
    pageStyle: "@page { size: A4; margin: 10mm; } @media print { body { -webkit-print-color-adjust: exact; } }",
  });

  const handleSaveAndPrint = async () => {
    const data = resumeDataRef.current;
    const invalidStep = RESUME_STEPS.findIndex((_, step) =>
      validateResumeStep(step, data, selectedTemplateId).length > 0
    );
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
    if (saveSuccess && triggerPrint) triggerPrint();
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

  return { handleSaveAndPrint, handleRetrySave, saveStatusMessage };
};

export default useSaveActions;