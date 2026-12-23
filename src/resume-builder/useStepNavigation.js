import { useBuilderContext } from "../context/BuilderContext";
import { isResumeStepComplete, validateResumeStep } from "./validation";
import { RESUME_STEPS, TEMPLATE_STEP_INDEX, stepHasContent } from "./model";

const useStepNavigation = ({
  resumeDataRef,
  selectedTemplateId,
  requestGuardedNavigation,
}) => {
  const {
    activeStep,
    setActiveStep,
    maxUnlockedStep,
    setMaxUnlockedStep,
    skippedSteps,
    setSkippedSteps,
    stepErrors,
    setStepErrors,
    contactFieldsValidated,
    setContactFieldsValidated,
  } = useBuilderContext();

  const handleContinue = () => {
    const data = resumeDataRef.current;
    if (activeStep === 0) setContactFieldsValidated(true);
    const errors = validateResumeStep(activeStep, data, selectedTemplateId);
    setStepErrors(errors);
    if (errors.length) return;

    const nextStep = Math.min(activeStep + 1, RESUME_STEPS.length - 1);
    requestGuardedNavigation(() => {
      const currentData = resumeDataRef.current;
      if (activeStep > 0 && activeStep < TEMPLATE_STEP_INDEX && !stepHasContent(activeStep, currentData)) {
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

  return {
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
  };
};

export default useStepNavigation;