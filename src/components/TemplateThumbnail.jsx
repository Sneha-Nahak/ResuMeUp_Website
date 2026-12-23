import ResumeDocument from "../resume-templates/ResumeDocument";

export const TemplateThumbnailStyles = () => (
  <style>{`
    .resume-template-thumb {
      display: block;
      position: relative;
      height: 11.5rem;
      overflow: hidden;
      background: #eef2f3;
      border-radius: 0.45rem;
    }

    .resume-template-paper {
      position: absolute;
      top: 0.5rem;
      left: 50%;
      width: 794px;
      height: 1122px;
      transform: translateX(-50%) scale(0.19);
      transform-origin: top center;
      box-shadow: 0 4px 16px rgb(26 45 56 / 18%);
    }

    .resume-template-paper .resume-preview {
      width: 794px;
      min-width: 794px;
      max-width: none;
      min-height: 1122px;
      margin: 0;
      padding: 0;
    }

    .resume-template-gallery-card .resume-template-thumb {
      height: 15rem;
    }

    .resume-template-gallery-card .resume-template-paper {
      transform: translateX(-50%) scale(0.23);
    }

    @media (max-width: 550px) {
      .resume-template-thumb {
        height: 9.5rem;
      }

      .resume-template-paper {
        transform: translateX(-50%) scale(0.15);
      }
    }
  `}</style>
);

const TemplateThumbnail = ({
  templateId,
  resumeData,
  accentColor,
  as = "div",
}) => {
  const ThumbnailElement = as;

  return (
    <ThumbnailElement className="resume-template-thumb" aria-hidden="true">
      <ThumbnailElement className="resume-template-paper">
        <ThumbnailElement className="resume-preview">
          <ResumeDocument
            templateId={templateId}
            resumeData={resumeData}
            accentColor={accentColor}
          />
        </ThumbnailElement>
      </ThumbnailElement>
    </ThumbnailElement>
  );
};

export default TemplateThumbnail;