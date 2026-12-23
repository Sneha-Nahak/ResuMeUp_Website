import MonthYearPicker from "../MonthYearPicker";
import TextField from "../TextField";
import { isDateRangeInvalid } from "../../resume-builder/model";

const ExperienceStep = ({ experience, onUpdateField, onUpdateDate, onRemove, onAdd, active }) => (
  <section hidden={!active}>
    <h3>Experience</h3>
    {experience.map((entry, index) => (
      <div key={index} className="input-group experience-input-group">
        <TextField
          variant="builder"
          placeholder="Company"
          value={entry.company}
          onChange={(event) => onUpdateField(index, "company", event.target.value)}
          onBlur={(event) => onUpdateField(index, "company", event.target.value.trim())}
        />
        <TextField
          variant="builder"
          placeholder="Position"
          value={entry.position}
          onChange={(event) => onUpdateField(index, "position", event.target.value)}
          onBlur={(event) => onUpdateField(index, "position", event.target.value.trim())}
        />
        <div className="resume-date-field">
          <MonthYearPicker
            id={`experience-start-${index}`}
            placeholder="Start month/year"
            value={entry.startMonthYear || ""}
            maxValue={entry.endMonthYear || ""}
            onChange={(value) => onUpdateDate(index, "startMonthYear", value)}
          />
        </div>
        <div className="resume-date-field">
          <MonthYearPicker
            id={`experience-end-${index}`}
            placeholder={entry.currentlyWorking ? "Present" : "End month/year"}
            ariaLabel="End month/year"
            value={entry.endMonthYear || ""}
            minValue={entry.startMonthYear || ""}
            invalid={!entry.currentlyWorking && isDateRangeInvalid(entry.startMonthYear, entry.endMonthYear)}
            disabled={Boolean(entry.currentlyWorking)}
            onChange={(value) => onUpdateDate(index, "endMonthYear", value)}
          />
          {!entry.currentlyWorking && isDateRangeInvalid(entry.startMonthYear, entry.endMonthYear) && (
            <small id={`experience-end-${index}-error`} className="resume-field-error" role="alert">
              End date must be on or after the start date.
            </small>
          )}
        </div>
        <label className="resume-current-role">
          <input
            type="checkbox"
            checked={Boolean(entry.currentlyWorking)}
            onChange={(event) => onUpdateDate(index, "currentlyWorking", event.target.checked)}
          />
          <span>I currently work here</span>
        </label>
        <TextField
          variant="builder"
          multiline
          placeholder="Description"
          value={entry.description}
          onChange={(event) => onUpdateField(index, "description", event.target.value)}
          onBlur={(event) => onUpdateField(index, "description", event.target.value.trim())}
        />
        <button className="delete-btn" type="button" onClick={() => onRemove(index)}>Delete</button>
      </div>
    ))}
    <button className="add-btn" type="button" onClick={onAdd} aria-label="Add experience" title="Add experience">+</button>
  </section>
);

export default ExperienceStep;
