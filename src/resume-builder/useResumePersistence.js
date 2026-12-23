import { useCallback, useEffect, useRef } from "react";
import { useBuilderContext } from "../context/BuilderContext";
import {
  BACKEND_FETCH_URL,
  BACKEND_RESUME_URL,
  BACKEND_SAVE_URL,
  EMPTY_RESUME_SNAPSHOT,
  getRetryAfterMs,
  getSavedTimestamp,
  getPersistableResumeData,
  hasResumeContent,
  normalizeResumeData,
} from "./model";
import { isResumeAccentColor, isResumeTemplateId } from "../resume-templates/registry";

const RESUME_MISSING_CACHE_TTL_MS = 60_000;

// Share pending reads across StrictMode effect replays and briefly cache expected empty resumes.
const resumeFetchCache = new Map();

const useResumePersistence = ({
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
}) => {
  const {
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
  } = useBuilderContext();
  const resumeSaveInFlightRef = useRef(false);
  const retryAfterRef = useRef(0);
  const lastSavedSnapshotRef = useRef(EMPTY_RESUME_SNAPSHOT);
  const resumeSnapshotRef = useRef(resumeSnapshot);
  resumeSnapshotRef.current = resumeSnapshot;
  const isResumeDirty = resumeLoadState !== "loading" && resumeSnapshot !== lastSavedSnapshotRef.current;
  const isResumeDirtyRef = useRef(isResumeDirty);
  isResumeDirtyRef.current = isResumeDirty;

  const applyResumeData = useCallback((data) => {
    setPersonalInfo(data.personalInfo);
    setEducation(data.education);
    setExperience(data.experience);
    setProjects(data.projects);
    setSkills(data.skills);
    if (isResumeTemplateId(requestedTemplateId)) setSelectedTemplateId(requestedTemplateId);
    else if (isResumeTemplateId(data.templateId)) setSelectedTemplateId(data.templateId);
    if (isResumeAccentColor(data.accentColor)) setAccentColor(data.accentColor);
  }, [requestedTemplateId, setPersonalInfo, setEducation, setExperience, setProjects, setSkills, setSelectedTemplateId, setAccentColor]);

  useEffect(() => {
    if (isResumeTemplateId(requestedTemplateId)) setSelectedTemplateId(requestedTemplateId);
  }, [requestedTemplateId, setSelectedTemplateId]);

  const fetchResumeData = useCallback(async () => {
    const token = localStorage.getItem("token");

    if (!token) {
      setResumeLoadState("unavailable");
      setSaveStatus("unavailable");
      return;
    }

    if (!BACKEND_FETCH_URL) {
      console.error("Backend FETCH URL is not defined.");
      setResumeLoadState("unavailable");
      setSaveStatus("unavailable");
      return;
    }

    const cachedEntry = resumeFetchCache.get(token);
    const now = Date.now();

    if (cachedEntry?.status === "found" && cachedEntry.resumeData) {
      const fetchedData = normalizeResumeData(cachedEntry.resumeData);
      applyResumeData(fetchedData);
      setHasPreviousData(true);
      lastSavedSnapshotRef.current = cachedEntry.snapshot || JSON.stringify(getPersistableResumeData(fetchedData));
      if (cachedEntry.updatedAt) setLastSavedAt(getSavedTimestamp(cachedEntry.updatedAt));
      setResumeLoadState("ready");
      setSaveStatus("saved");
      return;
    }

    if (cachedEntry?.status === "missing" && now - cachedEntry.checkedAt < RESUME_MISSING_CACHE_TTL_MS) {
      setHasPreviousData(false);
      lastSavedSnapshotRef.current = EMPTY_RESUME_SNAPSHOT;
      setResumeLoadState("ready");
      setSaveStatus("ready");
      return;
    }

    const entry = cachedEntry?.status === "pending"
      ? cachedEntry
      : { status: "pending", checkedAt: now, noticeShown: false, promise: null };

    if (entry !== cachedEntry) {
      resumeFetchCache.set(token, entry);
      entry.promise = (async () => {
        try {
          const response = await fetch(BACKEND_FETCH_URL, {
            method: "GET",
            headers: {
              "Content-Type": "application/json",
              Authorization: "Bearer " + token,
            },
          });

          if (response.status === 404) return { status: "missing" };
          if (!response.ok) {
            console.error("Failed to fetch resume data:", response.status, response.statusText);
            return { status: "error" };
          }

          const data = await response.json();
          return data?.resumeData
            ? { status: "found", resumeData: data.resumeData }
            : { status: "missing" };
        } catch (error) {
          console.error("Error connecting to backend for fetch:", error);
          return { status: "error" };
        }
      })().then((result) => {
        if (resumeFetchCache.get(token) === entry) {
          if (result.status === "error") {
            resumeFetchCache.delete(token);
          } else {
            entry.status = result.status;
            entry.checkedAt = Date.now();
            if (result.status === "found") {
              entry.resumeData = normalizeResumeData(result.resumeData);
              entry.snapshot = JSON.stringify(getPersistableResumeData(entry.resumeData));
              entry.updatedAt = result.resumeData.updatedAt;
            }
            entry.promise = null;
          }
        }
        return result;
      });
    }

    const result = await entry.promise;
    const currentEntry = resumeFetchCache.get(token);

    // A successful save may finish while this read is still in flight.
    if (currentEntry !== entry && currentEntry?.status === "found") {
      setHasPreviousData(true);
      lastSavedSnapshotRef.current = currentEntry.snapshot || JSON.stringify(getPersistableResumeData(resumeDataRef.current));
      if (currentEntry.updatedAt) setLastSavedAt(getSavedTimestamp(currentEntry.updatedAt));
      setResumeLoadState("ready");
      setSaveStatus("saved");
      return;
    }

    if (result.status === "found") {
      const fetchedData = normalizeResumeData(result.resumeData);
      applyResumeData(fetchedData);
      lastSavedSnapshotRef.current = JSON.stringify(getPersistableResumeData(fetchedData));
      setHasPreviousData(true);
      setResumeLoadState("ready");
      setSaveStatus("saved");
      setLastSavedAt(getSavedTimestamp(result.resumeData.updatedAt));
      console.log("Resume data loaded successfully!");
    } else if (result.status === "missing") {
      setHasPreviousData(false);
      lastSavedSnapshotRef.current = EMPTY_RESUME_SNAPSHOT;
      setResumeLoadState("ready");
      setSaveStatus("ready");
      if (!entry.noticeShown) {
        entry.noticeShown = true;
        console.info("No previous resume data found for this user.");
      }
    } else {
      setResumeLoadState("error");
      setSaveStatus("error");
    }
  }, [applyResumeData, resumeDataRef]);

  useEffect(() => {
    fetchResumeData();
  }, [fetchResumeData]);

  const saveToBackend = useCallback(async (dataToSave = resumeDataRef.current) => {
    if (!BACKEND_SAVE_URL) {
      console.error("Backend URL is not defined in the environment variables.");
      setSaveStatus("unavailable");
      return false;
    }

    const token = localStorage.getItem("token");
    if (!token) {
      console.error("Cannot save resume without an authentication token.");
      setSaveStatus("error");
      return false;
    }

    if (Date.now() < retryAfterRef.current) {
      setSaveStatus("error");
      return false;
    }
    if (resumeSaveInFlightRef.current) return null;

    const persistableData = getPersistableResumeData(dataToSave);
    if (!hasPreviousData && !hasResumeContent(persistableData)) {
      setSaveStatus("ready");
      return false;
    }

    const snapshot = JSON.stringify(persistableData);
    if (snapshot === lastSavedSnapshotRef.current) {
      setSaveStatus(hasPreviousData ? "saved" : "ready");
      return hasPreviousData;
    }
    const method = hasPreviousData ? "PUT" : "POST";
    resumeSaveInFlightRef.current = true;
    setSaveStatus("saving");

    try {
      const response = await fetch(BACKEND_SAVE_URL, {
        method,
        headers: {
          "Content-Type": "application/json",
          Authorization: "Bearer " + token,
        },
        body: JSON.stringify(persistableData),
      });
      const responseData = await response.json().catch(() => ({}));

      if (!response.ok) {
        if (response.status === 429) {
          const retryAt = Date.now() + getRetryAfterMs(response);
          retryAfterRef.current = Math.max(retryAfterRef.current, retryAt);
          setRetryAfterUntil(retryAfterRef.current);
        }
        console.error("Failed to save resume data:", response.status, response.statusText);
        setSaveStatus("error");
        return false;
      }

      resumeFetchCache.set(token, {
        status: "found",
        checkedAt: Date.now(),
        snapshot,
        resumeData: normalizeResumeData(persistableData),
        updatedAt: responseData.updatedAt,
      });
      setHasPreviousData(true);
      lastSavedSnapshotRef.current = snapshot;
      setLastSavedAt(getSavedTimestamp(responseData.updatedAt));
      retryAfterRef.current = 0;
      setRetryAfterUntil(0);
      setSaveStatus(resumeSnapshotRef.current === snapshot ? "saved" : "unsaved");
      return true;
    } catch (error) {
      console.error("Error connecting to backend:", error);
      setSaveStatus("error");
      return false;
    } finally {
      resumeSaveInFlightRef.current = false;
    }
  }, [hasPreviousData, resumeDataRef]);

  useEffect(() => {
    if (!retryAfterUntil) return undefined;
    const timer = window.setTimeout(() => {
      retryAfterRef.current = 0;
      setRetryAfterUntil(0);
    }, Math.max(0, retryAfterUntil - Date.now()));
    return () => window.clearTimeout(timer);
  }, [retryAfterUntil]);

  useEffect(() => {
    const warnBeforeLeaving = (event) => {
      if (!isResumeDirtyRef.current) return;
      event.preventDefault();
      event.returnValue = "";
    };

    window.addEventListener("beforeunload", warnBeforeLeaving);
    return () => window.removeEventListener("beforeunload", warnBeforeLeaving);
  }, []);

  useEffect(() => {
    if (resumeLoadState !== "ready" || !BACKEND_RESUME_URL) return undefined;
    setSaveStatus((status) => {
      if (status === "saving" || (status === "error" && retryAfterUntil > Date.now())) return status;
      return resumeSnapshot === lastSavedSnapshotRef.current
        ? hasPreviousData ? "saved" : "ready"
        : "unsaved";
    });
    return undefined;
  }, [resumeSnapshot, resumeLoadState, hasPreviousData, retryAfterUntil]);

  return {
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
  };
};

export default useResumePersistence;
