import { sanitizeResumeName } from "../../resume-builder/model";
import { getPersonalInfoFieldError } from "../../resume-builder/validation";
import TextField from "../TextField";

const PersonalInformationStep = ({ personalInfo, setPersonalInfo, showValidation, active }) => {
  const updateField = (field, value) => {
    setPersonalInfo((info) => ({ ...info, [field]: value }));
  };

  const blurField = (field, normalize = (value) => String(value || "").trim()) => {
    setPersonalInfo((info) => ({ ...info, [field]: normalize(info[field]) }));
  };

  const validateField = (field) => (value) =>
    getPersonalInfoFieldError(field, { [field]: value }, true);

  return (
    <section hidden={!active}>
      <h3>Personal Information</h3>
      <p className="resume-required-hint">All fields are required.</p>
      <div className="input-group">
        <div className="resume-field">
          <TextField
            variant="builder"
            required
            placeholder="Full Name"
            value={personalInfo.name}
            validate={validateField("name")}
            showValidation={showValidation}
            errorId="resume-name-error"
            errorClassName="resume-field-error"
            onChange={(event) => updateField("name", sanitizeResumeName(event.target.value))}
            onBlur={() => blurField("name", (value) => sanitizeResumeName(value).trim())}
          />
        </div>
        <div className="resume-field">
          <TextField
            variant="builder"
            required
            type="email"
            placeholder="Email"
            value={personalInfo.email}
            validate={validateField("email")}
            showValidation={showValidation}
            errorId="resume-email-error"
            errorClassName="resume-field-error"
            onChange={(event) => updateField("email", event.target.value)}
            onBlur={() => blurField("email")}
          />
        </div>
        <div className="resume-field">
          <TextField
            variant="builder"
            required
            type="tel"
            inputMode="numeric"
            maxLength={15}
            placeholder="Phone"
            value={personalInfo.phone}
            validate={validateField("phone")}
            showValidation={showValidation}
            errorId="resume-phone-error"
            errorClassName="resume-field-error"
            onChange={(event) => updateField("phone", event.target.value.replace(/\D/g, ""))}
            onBlur={() => blurField("phone", (value) => String(value || "").replace(/\D/g, ""))}
          />
        </div>
        <div className="resume-field">
          <TextField
            variant="builder"
            required
            placeholder="Address / Location"
            value={personalInfo.address}
            validate={validateField("address")}
            showValidation={showValidation}
            errorId="resume-address-error"
            errorClassName="resume-field-error"
            onChange={(event) => updateField("address", event.target.value)}
            onBlur={() => blurField("address")}
          />
        </div>
        <div className="resume-field">
          <TextField
            variant="builder"
            required
            placeholder="LinkedIn Link"
            value={personalInfo.linkedinLink || ""}
            validate={validateField("linkedinLink")}
            showValidation={showValidation}
            errorId="resume-linkedin-error"
            errorClassName="resume-field-error"
            onChange={(event) => updateField("linkedinLink", event.target.value)}
            onBlur={() => blurField("linkedinLink")}
          />
        </div>
        <div className="resume-field">
          <TextField
            variant="builder"
            required
            placeholder="GitHub Link"
            value={personalInfo.githubLink || ""}
            validate={validateField("githubLink")}
            showValidation={showValidation}
            errorId="resume-github-error"
            errorClassName="resume-field-error"
            onChange={(event) => updateField("githubLink", event.target.value)}
            onBlur={() => blurField("githubLink")}
          />
        </div>
        <div className="resume-field resume-field-wide">
          <TextField
            variant="builder"
            multiline
            required
            placeholder="Professional Summary"
            value={personalInfo.summary}
            validate={validateField("summary")}
            showValidation={showValidation}
            errorId="resume-summary-error"
            errorClassName="resume-field-error"
            onChange={(event) => updateField("summary", event.target.value)}
            onBlur={() => blurField("summary")}
          />
        </div>
      </div>
    </section>
  );
};

export default PersonalInformationStep;
