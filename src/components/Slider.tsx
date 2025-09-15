import * as React from "react";

export interface SliderProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "onChange"> {
  value?: number | number[];
  defaultValue?: number | number[];
  min?: number;
  max?: number;
  step?: number;
  range?: boolean;
  disabled?: boolean;
  vertical?: boolean;
  showMarks?: boolean;
  marks?: Record<number, string | React.ReactNode>;
  showTooltip?: boolean;
  formatTooltip?: (value: number) => string;
  onChange?: (value: number | number[]) => void;
  onChangeCommitted?: (value: number | number[]) => void;
  size?: "sm" | "md" | "lg";
  variant?: "default" | "primary" | "secondary";
}

const classesBySize: Record<NonNullable<SliderProps["size"]>, string> = {
  sm: "slider-sm",
  md: "slider-md",
  lg: "slider-lg",
};

const classesByVariant: Record<NonNullable<SliderProps["variant"]>, string> = {
  default: "slider-default",
  primary: "slider-primary",
  secondary: "slider-secondary",
};

export const Slider = React.forwardRef<HTMLDivElement, SliderProps>(
  ({
    value: controlledValue,
    defaultValue = 0,
    min = 0,
    max = 100,
    step = 1,
    range = false,
    disabled = false,
    vertical = false,
    showMarks = false,
    marks,
    showTooltip = false,
    formatTooltip = (val) => val.toString(),
    onChange,
    onChangeCommitted,
    size = "md",
    variant = "default",
    className,
    ...rest
  }, ref) => {
    const [internalValue, setInternalValue] = React.useState<number | number[]>(
      range ? (Array.isArray(defaultValue) ? defaultValue : [min, defaultValue as number]) : (defaultValue as number)
    );
    const [isDragging, setIsDragging] = React.useState(false);
    const [activeThumb, setActiveThumb] = React.useState<number | null>(null);
    
    const sliderRef = React.useRef<HTMLDivElement>(null);
    const combinedRef = React.useMemo(() => ref || sliderRef, [ref]);

    const isControlled = controlledValue !== undefined;
    const value = isControlled ? controlledValue : internalValue;

    const classes = `slider ${vertical ? "slider-vertical" : "slider-horizontal"} ${
      classesBySize[size]
    } ${classesByVariant[variant]} ${disabled ? "slider-disabled" : ""} ${className || ""}`.trim();

    const normalizeValue = (val: number) => {
      return Math.min(Math.max(val, min), max);
    };

    const getPercentage = (val: number) => {
      return ((val - min) / (max - min)) * 100;
    };

    const getValueFromPosition = (clientX: number, clientY: number) => {
      if (!combinedRef || !("current" in combinedRef) || !combinedRef.current) return min;
      
      const rect = combinedRef.current.getBoundingClientRect();
      const percentage = vertical
        ? (rect.bottom - clientY) / rect.height
        : (clientX - rect.left) / rect.width;
      
      const rawValue = min + percentage * (max - min);
      const steppedValue = Math.round(rawValue / step) * step;
      return normalizeValue(steppedValue);
    };

    const updateValue = (newValue: number | number[]) => {
      if (onChange) {
        onChange(newValue);
      }
      if (!isControlled) {
        setInternalValue(newValue);
      }
    };

    const handleMouseDown = (event: React.MouseEvent, thumbIndex?: number) => {
      if (disabled) return;
      
      event.preventDefault();
      setIsDragging(true);
      
      if (range && Array.isArray(value)) {
        if (thumbIndex !== undefined) {
          setActiveThumb(thumbIndex);
        } else {
          // Determine which thumb is closer
          const newValue = getValueFromPosition(event.clientX, event.clientY);
          const distances = value.map(val => Math.abs(val - newValue));
          const closestIndex = distances.indexOf(Math.min(...distances));
          setActiveThumb(closestIndex);
        }
      } else {
        const newValue = getValueFromPosition(event.clientX, event.clientY);
        updateValue(newValue);
      }
    };

    const handleMouseMove = React.useCallback((event: MouseEvent) => {
      if (!isDragging || disabled) return;
      
      const newValue = getValueFromPosition(event.clientX, event.clientY);
      
      if (range && Array.isArray(value) && activeThumb !== null) {
        const newRange = [...value];
        newRange[activeThumb] = newValue;
        // Ensure min <= max for range
        if (newRange[0] > newRange[1]) {
          newRange.reverse();
          setActiveThumb(activeThumb === 0 ? 1 : 0);
        }
        updateValue(newRange);
      } else if (!range) {
        updateValue(newValue);
      }
    }, [isDragging, disabled, range, value, activeThumb, getValueFromPosition, updateValue]);

    const handleMouseUp = React.useCallback(() => {
      if (isDragging) {
        setIsDragging(false);
        setActiveThumb(null);
        if (onChangeCommitted) {
          onChangeCommitted(value);
        }
      }
    }, [isDragging, onChangeCommitted, value]);

    React.useEffect(() => {
      if (isDragging) {
        document.addEventListener("mousemove", handleMouseMove);
        document.addEventListener("mouseup", handleMouseUp);
        
        return () => {
          document.removeEventListener("mousemove", handleMouseMove);
          document.removeEventListener("mouseup", handleMouseUp);
        };
      }
    }, [isDragging, handleMouseMove, handleMouseUp]);

    const handleKeyDown = (event: React.KeyboardEvent, thumbIndex = 0) => {
      if (disabled) return;
      
      const isRange = range && Array.isArray(value);
      const currentValue = isRange ? value[thumbIndex] : (value as number);
      let newValue = currentValue;
      
      switch (event.key) {
        case "ArrowRight":
        case "ArrowUp":
          event.preventDefault();
          newValue = Math.min(currentValue + step, max);
          break;
        case "ArrowLeft":
        case "ArrowDown":
          event.preventDefault();
          newValue = Math.max(currentValue - step, min);
          break;
        case "Home":
          event.preventDefault();
          newValue = min;
          break;
        case "End":
          event.preventDefault();
          newValue = max;
          break;
        case "PageUp":
          event.preventDefault();
          newValue = Math.min(currentValue + step * 10, max);
          break;
        case "PageDown":
          event.preventDefault();
          newValue = Math.max(currentValue - step * 10, min);
          break;
        default:
          return;
      }
      
      if (isRange) {
        const newRange = [...value];
        newRange[thumbIndex] = newValue;
        updateValue(newRange);
      } else {
        updateValue(newValue);
      }
    };

    const renderThumb = (val: number, index = 0) => (
      <div
        key={index}
        className={`slider-thumb ${activeThumb === index ? "slider-thumb-active" : ""}`}
        style={{
          [vertical ? "bottom" : "left"]: `${getPercentage(val)}%`,
        }}
        onMouseDown={(e) => handleMouseDown(e, index)}
        onKeyDown={(e) => handleKeyDown(e, index)}
        tabIndex={disabled ? -1 : 0}
        role="slider"
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuenow={val}
        aria-orientation={vertical ? "vertical" : "horizontal"}
        aria-disabled={disabled}
      >
        {showTooltip && (
          <div className="slider-tooltip">
            {formatTooltip(val)}
          </div>
        )}
      </div>
    );

    const renderMarks = () => {
      if (!showMarks && !marks) return null;
      
      const markValues = marks ? Object.keys(marks).map(Number) : [];
      const defaultMarks = !marks && showMarks 
        ? Array.from({ length: Math.floor((max - min) / step) + 1 }, (_, i) => min + i * step)
        : [];
      
      const allMarks = marks ? markValues : defaultMarks;
      
      return allMarks.map(markValue => (
        <div
          key={markValue}
          className="slider-mark"
          style={{
            [vertical ? "bottom" : "left"]: `${getPercentage(markValue)}%`,
          }}
        >
          <div className="slider-mark-dot" />
          {marks && marks[markValue] && (
            <div className="slider-mark-label">
              {marks[markValue]}
            </div>
          )}
        </div>
      ));
    };

    const getTrackStyle = () => {
      if (range && Array.isArray(value)) {
        const [start, end] = value.sort((a, b) => a - b);
        return {
          [vertical ? "bottom" : "left"]: `${getPercentage(start)}%`,
          [vertical ? "height" : "width"]: `${getPercentage(end) - getPercentage(start)}%`,
        };
      } else {
        return {
          [vertical ? "height" : "width"]: `${getPercentage(value as number)}%`,
        };
      }
    };

    return (
      <div
        {...rest}
        ref={combinedRef}
        className={classes}
        onMouseDown={handleMouseDown}
      >
        <div className="slider-rail" />
        <div className="slider-track" style={getTrackStyle()} />
        {renderMarks()}
        {range && Array.isArray(value)
          ? value.map((val, index) => renderThumb(val, index))
          : renderThumb(value as number)
        }
      </div>
    );
  }
);
Slider.displayName = "Slider";