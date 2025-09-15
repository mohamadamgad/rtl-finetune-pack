import * as React from "react";

export interface CalendarEvent {
  id: string;
  title: string;
  start: Date;
  end: Date;
  color?: string;
  allDay?: boolean;
  description?: string;
}

export interface CalendarProps extends React.HTMLAttributes<HTMLDivElement> {
  value?: Date;
  defaultValue?: Date;
  onChange?: (date: Date) => void;
  mode?: "month" | "year" | "decade";
  events?: CalendarEvent[];
  onEventClick?: (event: CalendarEvent) => void;
  disabledDate?: (date: Date) => boolean;
  cellRender?: (date: Date, events: CalendarEvent[]) => React.ReactNode;
  headerRender?: (date: Date, onNavigate: (date: Date) => void) => React.ReactNode;
  showWeekNumbers?: boolean;
  firstDayOfWeek?: 0 | 1 | 2 | 3 | 4 | 5 | 6; // 0 = Sunday
  locale?: {
    monthNames: string[];
    dayNames: string[];
    today: string;
  };
}

const defaultLocale = {
  monthNames: [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ],
  dayNames: ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"],
  today: "Today"
};

export const Calendar = React.forwardRef<HTMLDivElement, CalendarProps>(
  ({
    value: controlledValue,
    defaultValue,
    onChange,
    mode = "month",
    events = [],
    onEventClick,
    disabledDate,
    cellRender,
    headerRender,
    showWeekNumbers = false,
    firstDayOfWeek = 0,
    locale = defaultLocale,
    className,
    ...rest
  }, ref) => {
    const [internalValue, setInternalValue] = React.useState<Date>(
      defaultValue || new Date()
    );
    const [viewDate, setViewDate] = React.useState<Date>(
      controlledValue || defaultValue || new Date()
    );

    const isControlled = controlledValue !== undefined;
    const currentValue = isControlled ? controlledValue : internalValue;

    const classes = `calendar calendar-${mode} ${className || ""}`.trim();

    const updateValue = (newValue: Date) => {
      if (onChange) {
        onChange(newValue);
      }
      if (!isControlled) {
        setInternalValue(newValue);
      }
    };

    const isSameDay = (date1: Date, date2: Date): boolean => {
      return date1.getDate() === date2.getDate() &&
             date1.getMonth() === date2.getMonth() &&
             date1.getFullYear() === date2.getFullYear();
    };

    const isSameMonth = (date1: Date, date2: Date): boolean => {
      return date1.getMonth() === date2.getMonth() &&
             date1.getFullYear() === date2.getFullYear();
    };

    const isToday = (date: Date): boolean => {
      return isSameDay(date, new Date());
    };

    const getWeekNumber = (date: Date): number => {
      const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
      const dayNum = d.getUTCDay() || 7;
      d.setUTCDate(d.getUTCDate() + 4 - dayNum);
      const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
      return Math.ceil((((d.getTime() - yearStart.getTime()) / 86400000) + 1) / 7);
    };

    const getMonthDays = (date: Date): Date[][] => {
      const year = date.getFullYear();
      const month = date.getMonth();
      const firstDay = new Date(year, month, 1);
      const lastDay = new Date(year, month + 1, 0);
      
      // Adjust start day based on firstDayOfWeek
      const startDay = (firstDay.getDay() - firstDayOfWeek + 7) % 7;
      const startDate = new Date(firstDay);
      startDate.setDate(startDate.getDate() - startDay);

      const weeks: Date[][] = [];
      let currentWeek: Date[] = [];
      
      for (let i = 0; i < 42; i++) { // 6 weeks max
        const currentDate = new Date(startDate);
        currentDate.setDate(startDate.getDate() + i);
        
        currentWeek.push(currentDate);
        
        if (currentWeek.length === 7) {
          weeks.push(currentWeek);
          currentWeek = [];
        }
        
        // Stop if we've filled the current month and have a complete week
        if (currentDate > lastDay && currentWeek.length === 0) {
          break;
        }
      }
      
      return weeks;
    };

    const getYearMonths = (date: Date): Date[] => {
      const year = date.getFullYear();
      return Array.from({ length: 12 }, (_, i) => new Date(year, i, 1));
    };

    const getDecadeYears = (date: Date): Date[] => {
      const year = date.getFullYear();
      const startYear = Math.floor(year / 10) * 10;
      return Array.from({ length: 12 }, (_, i) => new Date(startYear + i - 1, 0, 1));
    };

    const getEventsForDate = (date: Date): CalendarEvent[] => {
      return events.filter(event => {
        if (event.allDay) {
          return isSameDay(event.start, date);
        }
        return event.start <= date && event.end >= date;
      });
    };

    const handleDateClick = (date: Date) => {
      if (disabledDate && disabledDate(date)) return;
      
      if (mode === "month") {
        updateValue(date);
      } else if (mode === "year") {
        setViewDate(date);
        // Could trigger mode change to month here
      } else if (mode === "decade") {
        setViewDate(date);
        // Could trigger mode change to year here
      }
    };

    const handleEventClick = (event: CalendarEvent, e: React.MouseEvent) => {
      e.stopPropagation();
      if (onEventClick) {
        onEventClick(event);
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

    const navigateDecade = (direction: number) => {
      const newDate = new Date(viewDate);
      newDate.setFullYear(newDate.getFullYear() + (direction * 10));
      setViewDate(newDate);
    };

    const handleNavigation = (direction: number) => {
      switch (mode) {
        case "month":
          navigateMonth(direction);
          break;
        case "year":
          navigateYear(direction);
          break;
        case "decade":
          navigateDecade(direction);
          break;
      }
    };

    const renderMonthView = () => {
      const weeks = getMonthDays(viewDate);
      const orderedDayNames = [...locale.dayNames.slice(firstDayOfWeek), ...locale.dayNames.slice(0, firstDayOfWeek)];

      return (
        <div className="calendar-month-view">
          <div className="calendar-weekdays">
            {showWeekNumbers && <div className="calendar-weekday calendar-week-number-header">Wk</div>}
            {orderedDayNames.map(day => (
              <div key={day} className="calendar-weekday">
                {day}
              </div>
            ))}
          </div>
          
          <div className="calendar-month-body">
            {weeks.map((week, weekIndex) => (
              <div key={weekIndex} className="calendar-week">
                {showWeekNumbers && (
                  <div className="calendar-week-number">
                    {getWeekNumber(week[0])}
                  </div>
                )}
                {week.map((date, dayIndex) => {
                  const isCurrentMonth = isSameMonth(date, viewDate);
                  const isSelected = isSameDay(date, currentValue);
                  const isTodayDate = isToday(date);
                  const isDisabled = disabledDate && disabledDate(date);
                  const dayEvents = getEventsForDate(date);

                  return (
                    <div
                      key={dayIndex}
                      className={`calendar-cell calendar-date ${
                        !isCurrentMonth ? "calendar-date-other-month" : ""
                      } ${isSelected ? "calendar-date-selected" : ""} ${
                        isTodayDate ? "calendar-date-today" : ""
                      } ${isDisabled ? "calendar-date-disabled" : ""}`}
                      onClick={() => handleDateClick(date)}
                      role="gridcell"
                      aria-selected={isSelected}
                      aria-label={date.toDateString()}
                      tabIndex={isSelected ? 0 : -1}
                    >
                      {cellRender ? cellRender(date, dayEvents) : (
                        <>
                          <div className="calendar-date-content">
                            <span className="calendar-date-number">{date.getDate()}</span>
                          </div>
                          {dayEvents.length > 0 && (
                            <div className="calendar-events">
                              {dayEvents.slice(0, 3).map(event => (
                                <div
                                  key={event.id}
                                  className="calendar-event"
                                  style={{ backgroundColor: event.color }}
                                  onClick={(e) => handleEventClick(event, e)}
                                  title={event.title}
                                >
                                  {event.title}
                                </div>
                              ))}
                              {dayEvents.length > 3 && (
                                <div className="calendar-event-more">
                                  +{dayEvents.length - 3} more
                                </div>
                              )}
                            </div>
                          )}
                        </>
                      )}
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      );
    };

    const renderYearView = () => {
      const months = getYearMonths(viewDate);

      return (
        <div className="calendar-year-view">
          <div className="calendar-year-body">
            {Array.from({ length: 4 }, (_, rowIndex) => (
              <div key={rowIndex} className="calendar-year-row">
                {months.slice(rowIndex * 3, (rowIndex + 1) * 3).map(month => {
                  const isSelected = isSameMonth(month, currentValue);
                  const isCurrentMonth = isSameMonth(month, new Date());

                  return (
                    <div
                      key={month.getMonth()}
                      className={`calendar-cell calendar-month ${
                        isSelected ? "calendar-month-selected" : ""
                      } ${isCurrentMonth ? "calendar-month-current" : ""}`}
                      onClick={() => handleDateClick(month)}
                      role="gridcell"
                      aria-selected={isSelected}
                      tabIndex={isSelected ? 0 : -1}
                    >
                      {locale.monthNames[month.getMonth()]}
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      );
    };

    const renderDecadeView = () => {
      const years = getDecadeYears(viewDate);

      return (
        <div className="calendar-decade-view">
          <div className="calendar-decade-body">
            {Array.from({ length: 4 }, (_, rowIndex) => (
              <div key={rowIndex} className="calendar-decade-row">
                {years.slice(rowIndex * 3, (rowIndex + 1) * 3).map(year => {
                  const isSelected = year.getFullYear() === currentValue.getFullYear();
                  const isCurrentYear = year.getFullYear() === new Date().getFullYear();

                  return (
                    <div
                      key={year.getFullYear()}
                      className={`calendar-cell calendar-year ${
                        isSelected ? "calendar-year-selected" : ""
                      } ${isCurrentYear ? "calendar-year-current" : ""}`}
                      onClick={() => handleDateClick(year)}
                      role="gridcell"
                      aria-selected={isSelected}
                      tabIndex={isSelected ? 0 : -1}
                    >
                      {year.getFullYear()}
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      );
    };

    const getTitle = () => {
      switch (mode) {
        case "month":
          return `${locale.monthNames[viewDate.getMonth()]} ${viewDate.getFullYear()}`;
        case "year":
          return viewDate.getFullYear().toString();
        case "decade":
          const startYear = Math.floor(viewDate.getFullYear() / 10) * 10;
          return `${startYear}-${startYear + 9}`;
        default:
          return "";
      }
    };

    return (
      <div {...rest} ref={ref} className={classes} role="grid">
        {headerRender ? headerRender(viewDate, setViewDate) : (
          <div className="calendar-header">
            <button
              type="button"
              className="calendar-nav-button"
              onClick={() => handleNavigation(-1)}
              aria-label="Previous"
            >
              ‹
            </button>
            
            <div className="calendar-title" role="heading" aria-level={2}>
              {getTitle()}
            </div>
            
            <button
              type="button"
              className="calendar-nav-button"
              onClick={() => handleNavigation(1)}
              aria-label="Next"
            >
              ›
            </button>
          </div>
        )}

        <div className="calendar-body">
          {mode === "month" && renderMonthView()}
          {mode === "year" && renderYearView()}
          {mode === "decade" && renderDecadeView()}
        </div>
      </div>
    );
  }
);
Calendar.displayName = "Calendar";