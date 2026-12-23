import { createContext, useContext, useState } from "react";

const BuilderContext = createContext(null);

export const BuilderProvider = ({ children }) => {
  const [activeStep, setActiveStep] = useState(0);
  const [maxUnlockedStep, setMaxUnlockedStep] = useState(0);
  const [skippedSteps, setSkippedSteps] = useState(() => new Set());
  const [stepErrors, setStepErrors] = useState([]);
  const [contactFieldsValidated, setContactFieldsValidated] = useState(false);

  const [hasPreviousData, setHasPreviousData] = useState(false);
  const [resumeLoadState, setResumeLoadState] = useState("loading");
  const [saveStatus, setSaveStatus] = useState("loading");
  const [lastSavedAt, setLastSavedAt] = useState(null);
  const [retryAfterUntil, setRetryAfterUntil] = useState(0);

  const [unsavedPromptOpen, setUnsavedPromptOpen] = useState(false);

  return (
    <BuilderContext.Provider
      value={{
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
        hasPreviousData,
        setHasPreviousData,
        resumeLoadState,
        setResumeLoadState,
        saveStatus,
        setSaveStatus,
        lastSavedAt,
        setLastSavedAt,
        retryAfterUntil,
        setRetryAfterUntil,
        unsavedPromptOpen,
        setUnsavedPromptOpen,
      }}
    >
      {children}
    </BuilderContext.Provider>
  );
};

export const useBuilderContext = () => {
  const context = useContext(BuilderContext);
  if (!context) {
    throw new Error("useBuilderContext must be used within a BuilderProvider");
  }
  return context;
};