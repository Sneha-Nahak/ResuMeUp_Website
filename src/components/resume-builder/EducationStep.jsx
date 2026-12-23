import FormControl from "@mui/material/FormControl";
import IconButton from "@mui/material/IconButton";
import MenuItem from "@mui/material/MenuItem";
import Select from "@mui/material/Select";
import { FiChevronDown } from "react-icons/fi";
import MonthYearPicker from "../MonthYearPicker";
import TextField from "../TextField";
import { DEGREE_OPTIONS, capitalizeResumeWords, isDateRangeInvalid } from "../../resume-builder/model";

const EducationStep = ({ education, onUpdateField, isOtherDegree, onDegreeChoice, onRemove, onAdd, active }) => (
  <section hidden={!active}>
    <h3>Education</h3>
    {education.map((entry, index) => (
      <div key={index} className="input-group education-input-group">
        <TextField
          variant="builder"
          placeholder="School"
          value={entry.school}
          onChange={(event) => onUpdateField(index, "school", capitalizeResumeWords(event.target.value))}
          onBlur={(event) => onUpdateField(index, "school", capitalizeResumeWords(event.target.value.trim()))}
        />
        {isOtherDegree(index, entry.degree) ? (
          <div className="resume-degree-control resume-degree-custom">
            <TextField
              variant="builder"
              value={entry.degree}
              placeholder="Enter your degree"
              aria-label={`Enter degree for education ${index + 1}`}
              onChange={(event) => onUpdateField(index, "degree", event.target.value)}
              onBlur={(event) => onUpdateField(index, "degree", event.target.value.trim())}
            />
            <IconButton
              className="resume-degree-mode-toggle"
              type="button"
              aria-label="Choose a degree from the list"
              title="Choose from degree list"
              onClick={() => onDegreeChoice(index, "")}
            >
              <FiChevronDown aria-hidden="true" />
            </IconButton>
          </div>
        ) : (
          <FormControl className="resume-degree-control" fullWidth>
            <Select
              value={entry.degree}
              displayEmpty
              inputProps={{ "aria-label": `Degree for education ${index + 1}` }}
              IconComponent={FiChevronDown}
              MenuProps={{ PaperProps: { className: "resume-degree-menu" } }}
              onChange={(event) => onDegreeChoice(index, event.target.value)}
              renderValue={(value) => value || <span className="resume-degree-placeholder">Select degree</span>}
            >
              <MenuItem value="" disabled>Select degree</MenuItem>
              {DEGREE_OPTIONS.map((degree) => <MenuItem key={degree} value={degree}>{degree}</MenuItem>)}
              <MenuItem value="Other">Other</MenuItem>
            </Select>
          </FormControl>
        )}
        <div className="resume-date-field">
          <MonthYearPicker
            id={`education-start-${index}`}
            placeholder="Start month/year"
            value={entry.startYear || ""}
            maxValue={entry.endYear || ""}
            onChange={(value) => onUpdateField(index, "startYear", value)}
          />
        </div>
        <div className="resume-date-field">
          <MonthYearPicker
            id={`education-end-${index}`}
            placeholder="End month/year"
            value={entry.endYear || ""}
            minValue={entry.startYear || ""}
            invalid={isDateRangeInvalid(entry.startYear, entry.endYear)}
            onChange={(value) => onUpdateField(index, "endYear", value)}
          />
          {isDateRangeInvalid(entry.startYear, entry.endYear) && (
            <small id={`education-end-${index}-error`} className="resume-field-error" role="alert">
              End date must be on or after the start date.
            </small>
          )}
        </div>
        <button className="delete-btn" type="button" onClick={() => onRemove(index)}>Delete</button>
      </div>
    ))}
    <button className="add-btn" type="button" onClick={onAdd} aria-label="Add education" title="Add education">+</button>
  </section>
);

export default EducationStep;
