import * as React from "react";

export interface DatePickerProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "onChange"> {
  value?: Date;
  defaultValue?: Date;
  onChange?: (date: Date | null) => void;
  format?: string;
  placeholder?: string;
  disabled?: boolean;
  readOnly?: boolean;
  clearable?: boolean;
  showToday?: boolean;
  minDate?: Date;
  maxDate?: Date;
  disabledDates?: (date: Date) => boolean;
  size?: "sm" | "md" | "lg";
  placement?: "top" | "bottom" | "left" | "right";
}

const monthNames = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December"
];

const dayNames = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];

const classesBySize: Record<NonNullable<DatePickerProps["size"]>, string> = {
  sm: "date-picker-sm",
  md: "date-picker-md",
  lg: "date-picker-lg",
};

export const DatePicker = React.forwardRef<HTMLDivElement, DatePickerProps>(
  ({
    value: controlledValue,
    defaultValue,
    onChange,
    format = "MM/DD/YYYY",
    placeholder = "Select date",
    disabled = false,
    readOnly = false,
    clearable = true,
    showToday = true,
    minDate,
    maxDate,
    disabledDates,
    size = "md",
    placement = "bottom",
    className,
    ...rest
  }, ref) => {
    const [internalValue, setInternalValue] = React.useState<Date | null>(defaultValue || null);
    const [isOpen, setIsOpen] = React.useState(false);
    const [viewDate, setViewDate] = React.useState(() => 
      controlledValue || defaultValue || new Date()
    );
    const [inputValue, setInputValue] = React.useState("");
    
    const containerRef = React.useRef<HTMLDivElement>(null);
    const inputRef = React.useRef<HTMLInputElement>(null);
    const combinedRef = React.useMemo(() => ref || containerRef, [ref]);

    const isControlled = controlledValue !== undefined;
    const currentValue = isControlled ? controlledValue : internalValue;

    React.useEffect(() => {
      if (currentValue) {
        setInputValue(formatDate(currentValue, format));
      } else {
        setInputValue("");
      }
    }, [currentValue, format]);

    const formatDate = (date: Date, formatStr: string): string => {
      const day = date.getDate().toString().padStart(2, "0");
      const month = (date.getMonth() + 1).toString().padStart(2, "0");
      const year = date.getFullYear().toString();
      
      return formatStr
        .replace("DD", day)
        .replace("MM", month)
        .replace("YYYY", year)
        .replace("YY", year.slice(-2));
    };

    const parseDate = (dateStr: string): Date | null => {
      const cleanStr = dateStr.replace(/[^\d]/g, "");
      if (cleanStr.length !== 8) return null;
      
      const month = parseInt(cleanStr.slice(0, 2), 10);
      const day = parseInt(cleanStr.slice(2, 4), 10);
      const year = parseInt(cleanStr.slice(4, 8), 10);
      
      if (month < 1 || month > 12 || day < 1 || day > 31) return null;
      
      const date = new Date(year, month - 1, day);
      if (date.getFullYear() !== year || date.getMonth() !== month - 1 || date.getDate() !== day) {
        return null;
      }
      
      return date;
    };

    const updateValue = (newValue: Date | null) => {
      if (onChange) {
        onChange(newValue);
      }
      if (!isControlled) {
        setInternalValue(newValue);
      }
    };

    const isDateDisabled = (date: Date): boolean => {
      if (minDate && date < minDate) return true;
      if (maxDate && date > maxDate) return true;
      if (disabledDates && disabledDates(date)) return true;
      return false;
    };

    const isSameDay = (date1: Date, date2: Date): boolean => {
      return date1.getDate() === date2.getDate() &&
             date1.getMonth() === date2.getMonth() &&
             date1.getFullYear() === date2.getFullYear();
    };

    const getDaysInMonth = (date: Date): Date[] => {
      const year = date.getFullYear();
      const month = date.getMonth();
      const firstDay = new Date(year, month, 1);
      const lastDay = new Date(year, month + 1, 0);
      const startDate = new Date(firstDay);
      
      // Get first day of week for the first day of month
      const startDay = firstDay.getDay();
      startDate.setDate(startDate.getDate() - startDay);
      
      const days: Date[] = [];
      const endDate = new Date(startDate);
      endDate.setDate(endDate.getDate() + 41); // 6 weeks
      
      for (let d = new Date(startDate); d <= endDate; d.setDate(d.getDate() + 1)) {
        days.push(new Date(d));
      }
      
      return days;
    };

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const value = e.target.value;
      setInputValue(value);
      
      const parsedDate = parseDate(value);
      if (parsedDate && !isDateDisabled(parsedDate)) {
        updateValue(parsedDate);
        setViewDate(parsedDate);
      }
    };

    const handleInputKeyDown = (e: React.KeyboardEvent) => {
      if (e.key === "Enter") {
        const parsedDate = parseDate(inputValue);
        if (parsedDate && !isDateDisabled(parsedDate)) {
          updateValue(parsedDate);
          setIsOpen(false);
        }
      }
      if (e.key === "Escape") {
        setInputValue(currentValue ? formatDate(currentValue, format) : "");
        setIsOpen(false);
      }
      if (e.key === "ArrowDown" && !isOpen) {
        setIsOpen(true);
      }
    };

    const handleDateClick = (date: Date) => {
      if (!isDateDisabled(date)) {
        updateValue(date);
        setIsOpen(false);
        inputRef.current?.focus();
      }
    };

    const handleClear = () => {
      updateValue(null);
      setInputValue("");
      inputRef.current?.focus();
    };

    const handleTodayClick = () => {
      const today = new Date();
      if (!isDateDisabled(today)) {
        updateValue(today);
        setViewDate(today);
        setIsOpen(false);
      }
    };

    const navigateMonth = (direction: number) => {
      const newDate = new Date(viewDate);
      newDate.setMonth(newDate.getMonth() + direction);
      setViewDate(newDate);
    };

    const navigateYear = (direction: number) => {
      const newDate = new Date(viewDate);
      newDate.setFullYear(newDate.getFullYear() + direction);
      setViewDate(newDate);
    };

    // Close on click outside
    React.useEffect(() => {
      const handleClickOutside = (event: MouseEvent) => {
        if (
          isOpen &&
          combinedRef &&
          "current" in combinedRef &&
          combinedRef.current &&
          !combinedRef.current.contains(event.target as Node)
        ) {
          setIsOpen(false);
        }
      };

      document.addEventListener("mousedown", handleClickOutside);
      return () => document.removeEventListener("mousedown", handleClickOutside);
    }, [isOpen, combinedRef]);

    const classes = `date-picker ${classesBySize[size]} ${
      disabled ? "date-picker-disabled" : ""
    } ${isOpen ? "date-picker-open" : ""} ${className || ""}`.trim();

    const today = new Date();
    const days = getDaysInMonth(viewDate);

    return (
      <div {...rest} ref={combinedRef} className={classes}>
        <div className="date-picker-input-wrapper">
          <input
            ref={inputRef}
            type="text"
            className="date-picker-input"
            value={inputValue}
            onChange={handleInputChange}
            onKeyDown={handleInputKeyDown}
            onFocus={() => !disabled && !readOnly && setIsOpen(true)}
            placeholder={placeholder}
            disabled={disabled}
            readOnly={readOnly}
            aria-label="Date input"
            aria-expanded={isOpen}
            aria-haspopup="dialog"
          />
          
          <div className="date-picker-suffix">
            {clearable && currentValue && !disabled && (
              <button
                type="button"
                className="date-picker-clear"
                onClick={handleClear}
                aria-label="Clear date"
                tabIndex={-1}
              >
                ×
              </button>
            )}
            <button
              type="button"
              className="date-picker-calendar-icon"
              onClick={() => !disabled && setIsOpen(!isOpen)}
              aria-label="Open calendar"
              disabled={disabled}
              tabIndex={-1}
            >
              📅
            </button>
          </div>
        </div>

        {isOpen && (
          <div
            className={`date-picker-panel date-picker-panel-${placement}`}
            role="dialog"
            aria-label="Date picker"
          >
            <div className="date-picker-header">
              <div className="date-picker-nav">
                <button
                  type="button"
                  className="date-picker-nav-button"
                  onClick={() => navigateYear(-1)}
                  aria-label="Previous year"
                >
                  «
                </button>
                <button
                  type="button"
                  className="date-picker-nav-button"
                  onClick={() => navigateMonth(-1)}
                  aria-label="Previous month"
                >
                  ‹
                </button>
              </div>
              
              <div className="date-picker-month-year">
                {monthNames[viewDate.getMonth()]} {viewDate.getFullYear()}
              </div>
              
              <div className="date-picker-nav">
                <button
                  type="button"
                  className="date-picker-nav-button"
                  onClick={() => navigateMonth(1)}
                  aria-label="Next month"
                >
                  ›
                </button>
                <button
                  type="button"
                  className="date-picker-nav-button"
                  onClick={() => navigateYear(1)}
                  aria-label="Next year"
                >
                  »
                </button>
              </div>
            </div>

            <div className="date-picker-calendar">
              <div className="date-picker-weekdays">
                {dayNames.map(day => (
                  <div key={day} className="date-picker-weekday">
                    {day}
                  </div>
                ))}
              </div>
              
              <div className="date-picker-days">
                {days.map((date, index) => {
                  const isCurrentMonth = date.getMonth() === viewDate.getMonth();
                  const isSelected = currentValue && isSameDay(date, currentValue);
                  const isToday = isSameDay(date, today);
                  const isDisabled = isDateDisabled(date);
                  
                  return (
                    <button
                      key={index}
                      type="button"
                      className={`date-picker-day ${
                        !isCurrentMonth ? "date-picker-day-other-month" : ""
                      } ${isSelected ? "date-picker-day-selected" : ""} ${
                        isToday ? "date-picker-day-today" : ""
                      } ${isDisabled ? "date-picker-day-disabled" : ""}`}
                      onClick={() => handleDateClick(date)}
                      disabled={isDisabled}
                      aria-label={formatDate(date, "MM/DD/YYYY")}
                      aria-selected={isSelected}
                    >
                      {date.getDate()}
                    </button>
                  );
                })}
              </div>
            </div>

            {showToday && (
              <div className="date-picker-footer">
                <button
                  type="button"
                  className="date-picker-today-button"
                  onClick={handleTodayClick}
                  disabled={isDateDisabled(today)}
                >
                  Today
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    );
  }
);
DatePicker.displayName = "DatePicker";