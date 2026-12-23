import ResumeDocument from "../resume-templates/ResumeDocument";

const ResumePreviewPanelStyles = () => (
  <style>{`
    .resume-template-live-panel {
      min-width: 0;
      padding: 0.9rem;
      background: var(--bg-surface);
      border: 1px solid var(--border-subtle);
      border-radius: 0.9rem;
    }

    .resume-template-live-heading {
      display: flex;
      justify-content: space-between;
      gap: 0.75rem;
      margin-bottom: 0.75rem;
    }

    .resume-template-live-heading h4 {
      margin: 0 0 0.2rem;
    }

    .resume-template-live-heading p {
      margin: 0;
      color: var(--text-secondary);
      font-size: 0.85rem;
    }

    .resume-template-live-heading > span {
      align-self: center;
      padding: 0.3rem 0.55rem;
      color: var(--color-accent);
      background: var(--color-mint-white);
      border-radius: 999px;
      font-size: 0.72rem;
      font-weight: 700;
    }

    .resume-template-live-window {
      max-height: min(68vh, 700px);
      overflow: auto;
      padding: 0.6rem;
      background: #e9eef0;
      border-radius: 0.55rem;
    }

    .resume-template-live-window .resume-preview {
      width: 100%;
      max-width: 800px;
      margin: 0 auto;
      padding: 0;
      background: transparent;
      box-shadow: none;
    }

    .resume-template-live-window .resume-document {
      min-height: 250mm;
      padding: 10mm;
    }

    @media (max-width: 980px) {
      .resume-template-live-window {
        max-height: 65vh;
      }
    }
  `}</style>
);


const ResumePreviewPanel = ({
  mode = "live",
  id,
  previewRef,
  templateId,
  templateName,
  statusLabel = "Your details",
  resumeData,
  accentColor,
}) => {
  const preview = (
    <div id={id} className="resume-preview" ref={previewRef}>
      <ResumeDocument
        templateId={templateId}
        resumeData={resumeData}
        accentColor={accentColor}
      />
    </div>
  );

  if (mode === "document") return preview;

  return (
    <>
      <ResumePreviewPanelStyles />
      <aside className="resume-template-live-panel" aria-label="Live resume preview">
        <div className="resume-template-live-heading">
          <div>
            <h4>Live preview</h4>
            <p>{templateName}</p>
          </div>
          <span>{statusLabel}</span>
        </div>
        <div className="resume-template-live-window">
          {preview}
        </div>
      </aside>
    </>
  );
};

export default ResumePreviewPanel;