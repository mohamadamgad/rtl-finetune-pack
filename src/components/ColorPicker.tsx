import * as React from "react";

export interface ColorPickerProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "onChange"> {
  value?: string;
  defaultValue?: string;
  onChange?: (color: string) => void;
  disabled?: boolean;
  format?: "hex" | "rgb" | "hsl";
  showInput?: boolean;
  showPresets?: boolean;
  presets?: string[];
  size?: "sm" | "md" | "lg";
  placement?: "top" | "bottom" | "left" | "right";
}

const defaultPresets = [
  "#FF0000", "#FF8C00", "#FFD700", "#ADFF2F", "#00FF7F",
  "#00CED1", "#1E90FF", "#9932CC", "#FF1493", "#000000",
  "#808080", "#FFFFFF", "#8B4513", "#2F4F4F", "#800080",
];

const classesBySize: Record<NonNullable<ColorPickerProps["size"]>, string> = {
  sm: "color-picker-sm",
  md: "color-picker-md",
  lg: "color-picker-lg",
};

export const ColorPicker = React.forwardRef<HTMLDivElement, ColorPickerProps>(
  ({
    value: controlledValue,
    defaultValue = "#000000",
    onChange,
    disabled = false,
    format = "hex",
    showInput = true,
    showPresets = true,
    presets = defaultPresets,
    size = "md",
    placement = "bottom",
    className,
    ...rest
  }, ref) => {
    const [internalValue, setInternalValue] = React.useState(defaultValue);
    const [isOpen, setIsOpen] = React.useState(false);
    const [inputValue, setInputValue] = React.useState("");
    
    const containerRef = React.useRef<HTMLDivElement>(null);
    const panelRef = React.useRef<HTMLDivElement>(null);
    const combinedRef = React.useMemo(() => ref || containerRef, [ref]);

    const isControlled = controlledValue !== undefined;
    const currentValue = isControlled ? controlledValue : internalValue;

    React.useEffect(() => {
      setInputValue(currentValue);
    }, [currentValue]);

    const updateValue = (newValue: string) => {
      if (onChange) {
        onChange(newValue);
      }
      if (!isControlled) {
        setInternalValue(newValue);
      }
    };

    const hexToRgb = (hex: string) => {
      const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
      return result
        ? {
            r: parseInt(result[1], 16),
            g: parseInt(result[2], 16),
            b: parseInt(result[3], 16),
          }
        : null;
    };

    const rgbToHex = (r: number, g: number, b: number) => {
      return "#" + [r, g, b].map(x => {
        const hex = x.toString(16);
        return hex.length === 1 ? "0" + hex : hex;
      }).join("");
    };

    const hexToHsl = (hex: string) => {
      const rgb = hexToRgb(hex);
      if (!rgb) return null;
      
      const r = rgb.r / 255;
      const g = rgb.g / 255;
      const b = rgb.b / 255;
      
      const max = Math.max(r, g, b);
      const min = Math.min(r, g, b);
      let h = 0;
      let s = 0;
      const l = (max + min) / 2;
      
      if (max !== min) {
        const d = max - min;
        s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
        
        switch (max) {
          case r: h = (g - b) / d + (g < b ? 6 : 0); break;
          case g: h = (b - r) / d + 2; break;
          case b: h = (r - g) / d + 4; break;
        }
        h /= 6;
      }
      
      return {
        h: Math.round(h * 360),
        s: Math.round(s * 100),
        l: Math.round(l * 100),
      };
    };

    const formatColor = (hex: string) => {
      switch (format) {
        case "rgb": {
          const rgb = hexToRgb(hex);
          return rgb ? `rgb(${rgb.r}, ${rgb.g}, ${rgb.b})` : hex;
        }
        case "hsl": {
          const hsl = hexToHsl(hex);
          return hsl ? `hsl(${hsl.h}, ${hsl.s}%, ${hsl.l}%)` : hex;
        }
        default:
          return hex;
      }
    };

    const parseColorInput = (input: string): string | null => {
      // Remove whitespace
      input = input.trim();
      
      // Hex format
      if (/^#?[0-9A-Fa-f]{6}$/.test(input)) {
        return input.startsWith("#") ? input : `#${input}`;
      }
      
      // RGB format
      const rgbMatch = input.match(/rgb\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*\)/);
      if (rgbMatch) {
        const [, r, g, b] = rgbMatch.map(Number);
        if (r <= 255 && g <= 255 && b <= 255) {
          return rgbToHex(r, g, b);
        }
      }
      
      return null;
    };

    const handleToggle = () => {
      if (!disabled) {
        setIsOpen(!isOpen);
      }
    };

    const handlePresetClick = (color: string) => {
      updateValue(color);
      setIsOpen(false);
    };

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const value = e.target.value;
      setInputValue(value);
      
      const parsedColor = parseColorInput(value);
      if (parsedColor) {
        updateValue(parsedColor);
      }
    };

    const handleInputKeyDown = (e: React.KeyboardEvent) => {
      if (e.key === "Enter") {
        const parsedColor = parseColorInput(inputValue);
        if (parsedColor) {
          updateValue(parsedColor);
          setIsOpen(false);
        }
      }
      if (e.key === "Escape") {
        setInputValue(currentValue);
        setIsOpen(false);
      }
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

    const classes = `color-picker ${classesBySize[size]} ${
      disabled ? "color-picker-disabled" : ""
    } ${isOpen ? "color-picker-open" : ""} ${className || ""}`.trim();

    return (
      <div {...rest} ref={combinedRef} className={classes}>
        <div
          className="color-picker-trigger"
          onClick={handleToggle}
          role="button"
          tabIndex={disabled ? -1 : 0}
          aria-label="Open color picker"
          aria-expanded={isOpen}
          aria-disabled={disabled}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              handleToggle();
            }
          }}
        >
          <div
            className="color-picker-swatch"
            style={{ backgroundColor: currentValue }}
          />
          <span className="color-picker-arrow">▼</span>
        </div>

        {isOpen && (
          <div
            ref={panelRef}
            className={`color-picker-panel color-picker-panel-${placement}`}
            role="dialog"
            aria-label="Color picker"
          >
            {showInput && (
              <div className="color-picker-input-section">
                <input
                  type="text"
                  className="color-picker-input"
                  value={inputValue}
                  onChange={handleInputChange}
                  onKeyDown={handleInputKeyDown}
                  placeholder="Enter color value"
                  aria-label="Color value input"
                />
                <div className="color-picker-format-label">{format.toUpperCase()}</div>
              </div>
            )}

            {showPresets && (
              <div className="color-picker-presets">
                <div className="color-picker-presets-label">Presets</div>
                <div className="color-picker-presets-grid">
                  {presets.map((preset, index) => (
                    <button
                      key={index}
                      type="button"
                      className={`color-picker-preset ${
                        preset === currentValue ? "color-picker-preset-selected" : ""
                      }`}
                      style={{ backgroundColor: preset }}
                      onClick={() => handlePresetClick(preset)}
                      aria-label={`Select color ${preset}`}
                      title={preset}
                    />
                  ))}
                </div>
              </div>
            )}

            <div className="color-picker-footer">
              <div className="color-picker-preview">
                <div
                  className="color-picker-preview-swatch"
                  style={{ backgroundColor: currentValue }}
                />
                <span className="color-picker-preview-text">
                  {formatColor(currentValue)}
                </span>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }
);
ColorPicker.displayName = "ColorPicker";