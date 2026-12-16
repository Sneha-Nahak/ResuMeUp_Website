import { useState } from "react";
import Popover from "@mui/material/Popover";
import { FiCalendar, FiChevronLeft, FiChevronRight } from "react-icons/fi";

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
