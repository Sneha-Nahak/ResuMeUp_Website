import { useState } from "react";
import Popover from "@mui/material/Popover";
import { FiCalendar, FiChevronLeft, FiChevronRight } from "react-icons/fi";

export const MonthYearPickerStyles = () =>
(
  <style>{`
.resume-builder-container .education-input-group > .resume-month-picker-trigger {
    padding: 0.75rem 1rem;
}

.resume-builder-container .education-input-group .resume-date-field > .resume-month-picker-trigger {
    width: 100%;
    height: 3.25rem;
    min-height: 3.25rem;
    margin: 0;
    padding: 0.75rem 1rem;
    box-sizing: border-box;
}

.resume-builder-container .resume-month-picker-trigger {
    display: flex;
    align-items: center;
    justify-content: space-between;
    width: 100%;
    min-width: 0;
    height: auto;
    min-height: 3.2rem;
    margin: 0;
    padding: 0.9rem 1rem;
    color: var(--text-primary) !important;
    background: var(--bg-surface) !important;
    border: 1px solid var(--border-subtle);
    border-radius: var(--border-radius);
    box-shadow: inset 0 1px 3px color-mix(in srgb, var(--bg-dark) 5%, transparent);
    font: inherit;
    font-weight: 400;
    letter-spacing: 0;
    text-align: left;
}
.resume-builder-container .resume-month-picker-trigger:hover {
    color: var(--text-primary) !important;
    background: var(--bg-surface) !important;
    border-color: var(--color-accent);
    box-shadow: 0 0 0 3px var(--bg-accent-subtle);
    transform: none;
}
.resume-builder-container .resume-month-picker-trigger.is-invalid,
.resume-builder-container .resume-month-picker-trigger.is-invalid:hover {
    border-color: #a33636;
    box-shadow: 0 0 0 1px #a33636;
}
.resume-builder-container .resume-month-picker-trigger:disabled {
    color: #657269 !important;
    background: color-mix(in srgb, var(--bg-canvas) 55%, var(--bg-surface)) !important;
    border-color: var(--border-subtle);
    box-shadow: none;
    cursor: not-allowed;
    opacity: 1;
}
.resume-builder-container .resume-month-picker-trigger:disabled svg {
    color: color-mix(in srgb, var(--color-accent) 50%, var(--text-secondary));
}
.resume-month-picker-trigger .is-placeholder { color: #77847b; }
.resume-month-picker-trigger svg {
    width: clamp(1rem, 0.9rem + 0.25vw, 1.1rem);
    height: clamp(1rem, 0.9rem + 0.25vw, 1.1rem);
    flex: 0 0 auto;
    color: var(--color-accent);
}
.resume-month-picker-popover .MuiPopover-paper {
    overflow: visible;
    background: transparent;
    border-radius: 12px;
    box-shadow: none;
}
.resume-month-picker-panel {
    box-sizing: border-box;
    width: min(19rem, calc(100vw - 32px));
    padding: 1rem;
    color: var(--text-primary);
    background: var(--bg-surface);
    border: 1px solid var(--border-subtle);
    border-radius: 12px;
    box-shadow: var(--shadow-hover);
    font-family: inherit;
}
.resume-month-picker-year {
    display: grid;
    grid-template-columns: 2.5rem minmax(0, 1fr) 2.5rem;
    align-items: center;
    margin-bottom: 0.75rem;
    text-align: center;
}
.resume-month-picker-panel button {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    box-sizing: border-box;
    min-width: 0;
    margin: 0;
    color: var(--text-primary) !important;
    border: 1px solid transparent;
    box-shadow: none;
    font-family: inherit;
    font-size: 0.9rem;
    letter-spacing: 0;
    text-transform: none;
}
.resume-month-picker-year button {
    width: clamp(2rem, 1.8rem + 0.6vw, 2.25rem);
    height: clamp(2rem, 1.8rem + 0.6vw, 2.25rem);
    padding: 0;
    color: var(--color-accent) !important;
    background: transparent !important;
    border-radius: 50%;
}
.resume-month-picker-year button:hover {
    color: var(--color-accent) !important;
    background: var(--bg-accent-subtle) !important;
    transform: none;
}
.resume-month-picker-grid {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 0.4rem;
}
.resume-month-picker-grid button {
    width: 100%;
    height: clamp(2.25rem, 2.1rem + 0.4vw, 2.4rem);
    padding: 0.25rem;
    background: var(--bg-canvas) !important;
    border-radius: 8px;
}
.resume-month-picker-grid button:hover {
    background: var(--bg-accent-subtle) !important;
    border-color: var(--color-accent);
    transform: none;
}
.resume-month-picker-grid button:disabled,
.resume-month-picker-grid button:disabled:hover {
    color: #9ba69e !important;
    background: var(--bg-canvas) !important;
    border-color: transparent;
    cursor: not-allowed;
    opacity: 0.65;
    transform: none;
}
.resume-month-picker-grid button.is-selected,
.resume-month-picker-grid button.is-selected:hover {
    color: white !important;
    background: var(--color-accent) !important;
    border-color: var(--color-accent);
}
.resume-month-picker-footer {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-top: 0.75rem;
}
.resume-month-picker-footer button {
    height: clamp(2rem, 1.8rem + 0.5vw, 2.25rem);
    padding: 0 0.5rem;
    color: var(--color-accent) !important;
    background: transparent !important;
    border-radius: 6px;
    font-size: 0.82rem;
}
.resume-month-picker-footer button:hover {
    background: var(--bg-accent-subtle) !important;
    transform: none;
}

@media screen {
    .resume-builder-container .resume-month-picker-trigger {
        min-height: clamp(2.75rem, 2.55rem + 0.65vw, 3.2rem);
        font-size: clamp(0.88rem, 0.82rem + 0.2vw, 1rem);
    }

    .resume-month-picker-panel {
        padding: clamp(0.75rem, 0.7rem + 0.3vw, 1rem);
        font-size: clamp(0.85rem, 0.8rem + 0.2vw, 0.95rem);
    }

    .resume-month-picker-panel button {
        font-size: clamp(0.78rem, 0.72rem + 0.2vw, 0.9rem);
    }
}
  `}</style>
);

const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

const MonthYearPicker = ({
  value = "",
  onChange,
  placeholder,
  id,
  ariaLabel,
  disabled = false,
  invalid = false,
  minValue = "",
  maxValue = "",
}) => {
  const [anchorEl, setAnchorEl] = useState(null);
  const [visibleYear, setVisibleYear] = useState(new Date().getFullYear());
  const match = /^(\d{4})-(\d{2})$/.exec(value);
  const selectedYear = match ? Number(match[1]) : null;
  const selectedMonth = match ? Number(match[2]) : null;
  const isOpen = Boolean(anchorEl);
  const displayedValue = selectedYear && selectedMonth >= 1 && selectedMonth <= 12
    ? `${MONTHS[selectedMonth - 1].slice(0, 3)} ${selectedYear}`
    : "";
  const minDate = /^\d{4}-(0[1-9]|1[0-2])$/.test(minValue) ? minValue : "";
  const maxDate = /^\d{4}-(0[1-9]|1[0-2])$/.test(maxValue) ? maxValue : "";
  const isMonthAllowed = (year, month) => {
    const candidate = `${year}-${String(month + 1).padStart(2, "0")}`;
    return (!minDate || candidate >= minDate) && (!maxDate || candidate <= maxDate);
  };

  const openPicker = (event) => {
    setVisibleYear(selectedYear || new Date().getFullYear());
    setAnchorEl(event.currentTarget);
  };

  const closePicker = () => setAnchorEl(null);

  const selectMonth = (month) => {
    if (!isMonthAllowed(visibleYear, month)) return;
    onChange(`${visibleYear}-${String(month + 1).padStart(2, "0")}`);
    closePicker();
  };

  const selectCurrentMonth = () => {
    const now = new Date();
    if (!isMonthAllowed(now.getFullYear(), now.getMonth())) return;
    setVisibleYear(now.getFullYear());
    onChange(`${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`);
    closePicker();
  };

  return (
    <>
      <button
        id={id}
        className={`resume-month-picker-trigger${invalid ? " is-invalid" : ""}`}
        type="button"
        onClick={openPicker}
        aria-label={ariaLabel || `Choose ${placeholder}`}
        aria-haspopup="dialog"
        aria-expanded={isOpen}
        aria-controls={isOpen ? `${id}-panel` : undefined}
        aria-invalid={invalid || undefined}
        aria-describedby={invalid ? `${id}-error` : undefined}
        disabled={disabled}
      >
        <span className={displayedValue ? "" : "is-placeholder"}>
          {displayedValue || placeholder}
        </span>
        <FiCalendar aria-hidden="true" />
      </button>

      <Popover
        className="resume-month-picker-popover"
        open={isOpen}
        anchorEl={anchorEl}
        onClose={closePicker}
        anchorOrigin={{ vertical: "bottom", horizontal: "left" }}
        transformOrigin={{ vertical: "top", horizontal: "left" }}
      >
        <div
          id={`${id}-panel`}
          className="resume-month-picker-panel"
          role="dialog"
          aria-label={`${placeholder} picker`}
        >
          <div className="resume-month-picker-year">
            <button
              type="button"
              aria-label="Previous year"
              onClick={() => setVisibleYear((year) => year - 1)}
            >
              <FiChevronLeft aria-hidden="true" />
            </button>
            <strong>{visibleYear}</strong>
            <button
              type="button"
              aria-label="Next year"
              onClick={() => setVisibleYear((year) => year + 1)}
            >
              <FiChevronRight aria-hidden="true" />
            </button>
          </div>

          <div className="resume-month-picker-grid">
            {MONTHS.map((month, index) => (
              <button
                key={month}
                type="button"
                className={selectedYear === visibleYear && selectedMonth === index + 1 ? "is-selected" : ""}
                disabled={!isMonthAllowed(visibleYear, index)}
                onClick={() => selectMonth(index)}
                aria-pressed={selectedYear === visibleYear && selectedMonth === index + 1}
                aria-label={`${month} ${visibleYear}`}
              >
                {month.slice(0, 3)}
              </button>
            ))}
          </div>

          <div className="resume-month-picker-footer">
            <button type="button" onClick={() => { onChange(""); closePicker(); }}>
              Clear
            </button>
            <button
              type="button"
              onClick={selectCurrentMonth}
              disabled={!isMonthAllowed(new Date().getFullYear(), new Date().getMonth())}
            >
              This month
            </button>
          </div>
        </div>
      </Popover>
    </>
  );
};

export default MonthYearPicker;
