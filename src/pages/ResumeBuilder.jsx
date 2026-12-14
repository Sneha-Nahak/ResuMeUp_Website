import { useContext, useRef, useCallback, useEffect, useState } from "react";
import { ResumeContext } from "../context/ResumeContext";
import FeedbackDialog from "../components/FeedbackDialog.jsx";
import { useReactToPrint } from "react-to-print";
import "../styles/resume.css";

const BACKEND_SAVE_URL = import.meta.env.VITE_BACKEND_API_URL;
const BACKEND_FETCH_URL = BACKEND_SAVE_URL
  ? BACKEND_SAVE_URL.replace("/save", "/fetch")
  : "";

// Share a pending request across StrictMode effect replays and briefly cache an expected empty-resume response.
const resumeFetchCache = new Map();
const RESUME_MISSING_CACHE_TTL_MS = 60_000;

const ResumeBuilder = () => {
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
    addSkill,
    removeSkill,
  } = useContext(ResumeContext);

  const resumeRef = useRef(null);
  const [hasPreviousData, setHasPreviousData] = useState(false);
  const [feedback, setFeedback] = useState(null);

  const showFeedback = useCallback((message, severity = "info") => {
    setFeedback({ message, severity });
  }, []);

  const closeFeedback = useCallback(() => setFeedback(null), []);

  const fetchResumeData = useCallback(async () => {
    const token = localStorage.getItem("token");

    if (!token) return;

    if (!BACKEND_FETCH_URL) {
      console.error("Backend FETCH URL is not defined.");
      return;
    }

    const cachedEntry = resumeFetchCache.get(token);
    const now = Date.now();

    if (cachedEntry?.status === "found") {
      setHasPreviousData(true);
      return;
    }

    if (
      cachedEntry?.status === "missing" &&
      now - cachedEntry.checkedAt < RESUME_MISSING_CACHE_TTL_MS
    ) {
      setHasPreviousData(false);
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

          if (response.status === 404) {
            return { status: "missing" };
          }

          if (!response.ok) {
            console.error(
              "Failed to fetch resume data:",
              response.status,
              response.statusText
            );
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
            entry.promise = null;
          }
        }
        return result;
      });
    }

    const result = await entry.promise;
    const currentEntry = resumeFetchCache.get(token);

    // A successful save can finish while this read is still in flight.
    if (currentEntry !== entry && currentEntry?.status === "found") {
      setHasPreviousData(true);
      return;
    }

    if (result.status === "found") {
      const fetchedData = result.resumeData;
      setPersonalInfo(fetchedData.personalInfo || {});
      setEducation(fetchedData.education || []);
      setExperience(fetchedData.experience || []);
      setProjects(fetchedData.projects || []);
      setSkills(fetchedData.skills || []);
      setHasPreviousData(true);
      console.log("Resume data loaded successfully!");
    } else if (result.status === "missing") {
      setHasPreviousData(false);
      if (!entry.noticeShown) {
        entry.noticeShown = true;
        showFeedback("There is no previous data recorded from this user.", "info");
      }
    }
  }, [setPersonalInfo, setEducation, setExperience, setProjects, setSkills, showFeedback]);

  useEffect(() => {
    fetchResumeData();
  }, [fetchResumeData]);

  const saveToBackend = useCallback(
    async () => {
      if (!BACKEND_SAVE_URL) {
        console.error("Backend URL is not defined in the environment variables.");
        showFeedback("Configuration Error: Backend save path is missing.", "error");
        return false;
      }

      const token = localStorage.getItem("token");

      if (!token) {
        showFeedback("You must be logged in to save your resume.", "warning");
        return false;
      }

      const resumeData = {
        personalInfo,
        education,
        experience,
        projects,
        skills,
      };

      const method = hasPreviousData ? "PUT" : "POST";
      const url = BACKEND_SAVE_URL;

      try {
        const response = await fetch(url, {
          method: method,
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(resumeData),
        });

        if (response.ok) {
          resumeFetchCache.set(token, { status: "found", checkedAt: Date.now() });
          setHasPreviousData(true);
          console.log(
            `Resume data ${method === "PUT" ? "updated" : "saved"} successfully!`
          );
          showFeedback("Progress saved successfully!", "success");
          return true;
        } else if (response.status === 401 || response.status === 403) {
          showFeedback("Authentication failed. Please log in again.", "error");
          return false;
        } else {
          console.error(
            "Failed to save resume data:",
            response.status,
            response.statusText
          );
          showFeedback("Error saving resume data. Please check the console.", "error");
          return false;
        }
      } catch (error) {
        console.error("Error connecting to backend:", error);
        showFeedback("Network error while saving. Please try again.", "error");
        return false;
      }
    },
    [personalInfo, education, experience, projects, skills, hasPreviousData, showFeedback]
  );

  const triggerPrint = useReactToPrint({
    contentRef: resumeRef,
    documentTitle: "My_Resume",
    pageStyle:
      "@page { size: A4; margin: 10mm; } @media print { body { -webkit-print-color-adjust: exact; } }",
  });

  const handleSaveAndPrint = async () => {
    const saveSuccess = await saveToBackend();

    if (saveSuccess && triggerPrint) {
      triggerPrint();
    }
  };

  const updateEducationField = (index, field, value) => {
    const copy = [...education];
    copy[index] = { ...copy[index], [field]: value };
    setEducation(copy);
  };

  const updateExperienceField = (index, field, value) => {
    const copy = [...experience];
    copy[index] = { ...copy[index], [field]: value };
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

  return (
    <div className="resume-builder-container">
      <h2>Resume Builder</h2>

      {/* PERSONAL INFO */}
      <section>
        <h3>Personal Information</h3>
        <div className="input-group">
          <input
            placeholder="Full Name"
            value={personalInfo.name}
            onChange={(e) => setPersonalInfo({ ...personalInfo, name: e.target.value })}
          />
          <input
            placeholder="Email"
            value={personalInfo.email}
            onChange={(e) => setPersonalInfo({ ...personalInfo, email: e.target.value })}
          />
          <input
            placeholder="Phone"
            value={personalInfo.phone}
            onChange={(e) => setPersonalInfo({ ...personalInfo, phone: e.target.value })}
          />
          <input
            placeholder="Address / Location"
            value={personalInfo.address}
            onChange={(e) => setPersonalInfo({ ...personalInfo, address: e.target.value })}
          />
          <input
            placeholder="LinkedIn Link"
            value={personalInfo.linkedinLink || ""}
            onChange={(e) =>
              setPersonalInfo({ ...personalInfo, linkedinLink: e.target.value })
            }
          />
          <input
            placeholder="GitHub Link"
            value={personalInfo.githubLink || ""}
            onChange={(e) =>
              setPersonalInfo({ ...personalInfo, githubLink: e.target.value })
            }
          />
          <textarea
            placeholder="Professional Summary"
            value={personalInfo.summary}
            onChange={(e) => setPersonalInfo({ ...personalInfo, summary: e.target.value })}
          />
        </div>
      </section>

      {/* EDUCATION */}
      <section>
        <h3>Education</h3>
        {education.map((edu, i) => (
          <div key={i} className="input-group">
            <input
              placeholder="School"
              value={edu.school}
              onChange={(e) => updateEducationField(i, "school", e.target.value)}
            />
            <input
              placeholder="Degree"
              value={edu.degree}
              onChange={(e) => updateEducationField(i, "degree", e.target.value)}
            />
            <input
              type="month"
              placeholder="Start Month/Year"
              value={edu.startYear || ""}
              onChange={(e) => updateEducationField(i, "startYear", e.target.value)}
            />
            <input
              type="month"
              placeholder="End Month/Year"
              value={edu.endYear || ""}
              onChange={(e) => updateEducationField(i, "endYear", e.target.value)}
            />
            <button className="delete-btn" onClick={() => removeEducation(i)}>
              Delete
            </button>
          </div>
        ))}
        <button className="add-btn" onClick={addEducation}>
          Add Education
        </button>
      </section>

      {/* EXPERIENCE */}
      <section>
        <h3>Experience</h3>
        {experience.map((exp, i) => (
          <div key={i} className="input-group">
            <input
              placeholder="Company"
              value={exp.company}
              onChange={(e) => updateExperienceField(i, "company", e.target.value)}
            />
            <input
              placeholder="Position"
              value={exp.position}
              onChange={(e) => updateExperienceField(i, "position", e.target.value)}
            />
            <input
              placeholder="Duration (e.g., 2020-01-01 to Present)"
              value={exp.duration}
              onChange={(e) => updateExperienceField(i, "duration", e.target.value)}
            />
            <textarea
              placeholder="Description"
              value={exp.description}
              onChange={(e) => updateExperienceField(i, "description", e.target.value)}
            />
            <button className="delete-btn" onClick={() => removeExperience(i)}>
              Delete
            </button>
          </div>
        ))}
        <button className="add-btn" onClick={addExperience}>
          Add Experience
        </button>
      </section>

      {/* SKILLS */}
      <section>
        <h3>Skills</h3>
        {skills.map((skill, i) => (
          <div key={i} className="input-group skill-input-group">
            <input
              placeholder="Skill"
              value={skill}
              onChange={(e) => updateSkill(i, e.target.value)}
            />
            <button className="delete-btn" onClick={() => removeSkill(i)}>
              Delete
            </button>
          </div>
        ))}
        <button className="add-btn" onClick={addSkill}>
          Add Skill
        </button>
      </section>

      {/* PROJECTS */}
      <section>
        <h3>Projects</h3>
        {projects.map((proj, i) => (
          <div key={i} className="input-group">
            <input
              placeholder="Project Title"
              value={proj.title}
              onChange={(e) => updateProjectField(i, "title", e.target.value)}
            />
            <textarea
              placeholder="Description"
              value={proj.description}
              onChange={(e) => updateProjectField(i, "description", e.target.value)}
            />
            <input
              placeholder="GitHub Link"
              value={proj.githubLink}
              onChange={(e) => updateProjectField(i, "githubLink", e.target.value)}
            />
            <input
              placeholder="Live Link"
              value={proj.liveLink}
              onChange={(e) => updateProjectField(i, "liveLink", e.target.value)}
            />
            <input
              placeholder="Other/Social Link (optional)"
              value={proj.otherLink}
              onChange={(e) => updateProjectField(i, "otherLink", e.target.value)}
            />
            <button className="delete-btn" onClick={() => removeProject(i)}>
              Delete
            </button>
          </div>
        ))}
        <button className="add-btn" onClick={addProject}>
          Add Project
        </button>
      </section>

      <hr />

      <div style={{ display: "flex", justifyContent: "center", gap: "20px" }}>
        <button
          className="pdf-btn"
          style={{ backgroundColor: "var(--color-accent)" }}
          onClick={saveToBackend}
        >
          Save
        </button>

        <button className="pdf-btn" onClick={handleSaveAndPrint}>
          Download
        </button>
      </div>

      {/* RESUME PREVIEW */}
      <div id="resume-preview" className="resume-preview" ref={resumeRef}>
        <h2>{personalInfo.name || "My Resume"}</h2>

        <p className="contact-line">
          {personalInfo.phone && `Phone: ${personalInfo.phone}`}
          {personalInfo.email && personalInfo.phone && " | "}
          {personalInfo.email && (
            <a href={`mailto:${personalInfo.email}`}>{`Email: ${personalInfo.email}`}</a>
          )}
          {personalInfo.githubLink && (personalInfo.email || personalInfo.phone) && " | "}
          {personalInfo.githubLink && (
            <a href={personalInfo.githubLink} target="_blank" rel="noopener noreferrer">
              {`Github: ${personalInfo.githubLink}`}
            </a>
          )}
          {personalInfo.linkedinLink &&
            (personalInfo.email || personalInfo.phone || personalInfo.githubLink) &&
            " | "}
          {personalInfo.linkedinLink && (
            <a href={personalInfo.linkedinLink} target="_blank" rel="noopener noreferrer">
              {`Linkedin: ${personalInfo.linkedinLink}`}
            </a>
          )}
        </p>

        <p className="address-line">{personalInfo.address}</p>
        <p className="summary-line">
          <em>{personalInfo.summary}</em>
        </p>

        <section>
          <h3>Education</h3>
          <ul>
            {education.map((edu, i) => (
              <li key={i}>
                <strong>{edu.school || "School"}</strong> - {edu.degree || "Degree"}
                {((edu.startYear || edu.endYear) && " (") || ""}
                {edu.startYear}
                {(edu.startYear && edu.endYear && " - ") || ""}
                {edu.endYear || ""}
                {((edu.startYear || edu.endYear) && ")") || ""}
              </li>
            ))}
          </ul>
        </section>

        <section>
          <h3>Experience</h3>
          <ul>
            {experience.map((exp, i) => (
              <li key={i}>
                <strong>{exp.company || "Company"}</strong> - {exp.position || "Position"} (
                {exp.duration || "Duration"})
                <br />
                {exp.description || "Description..."}
              </li>
            ))}
          </ul>
        </section>

        <section>
          <h3>Skills</h3>
          <ul className="skill-list">
            {skills.length > 0 ? (
              skills.map((s, i) => <li key={i}>{s}</li>)
            ) : (
              <li>No skills added yet</li>
            )}
          </ul>
        </section>

        <section>
          <h3>Projects</h3>
          <ul>
            {projects.map((proj, i) => (
              <li key={i}>
                <strong>{proj.title || "Project Title"}</strong>
                <br />
                {proj.description || "Description..."}
                <br />
                {proj.githubLink && (
                  <a href={proj.githubLink} target="_blank" rel="noreferrer">
                    <strong>GitHub</strong>
                  </a>
                )}
                {proj.liveLink && (
                  <>
                    {" | "}
                    <a href={proj.liveLink} target="_blank" rel="noreferrer">
                      <strong>Live</strong>
                    </a>
                  </>
                )}
                {proj.otherLink && (
                  <>
                    {" | "}
                    <a href={proj.otherLink} target="_blank" rel="noreferrer">
                      <strong>Other</strong>
                    </a>
                  </>
                )}
              </li>
            ))}
          </ul>
        </section>
      </div>

      <FeedbackDialog
        open={Boolean(feedback)}
        message={feedback?.message || ""}
        severity={feedback?.severity || "info"}
        onClose={closeFeedback}
      />
    </div>
  );
};

export default ResumeBuilder;
