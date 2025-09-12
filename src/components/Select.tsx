import * as React from "react";

export interface SelectOption {
    value: string | number;
    label: string;
    disabled?: boolean;
}

export interface SelectProps extends Omit<React.SelectHTMLAttributes<HTMLSelectElement>, "size"> {
    options: SelectOption[];
    label?: string;
    error?: string;
    helperText?: string;
    variant?: "default" | "filled" | "outlined";
    size?: "sm" | "md" | "lg";
    placeholder?: string;
    clearable?: boolean;
    onClear?: () => void;
}

const classesByVariant: Record<NonNullable<SelectProps["variant"]>, string> = {
    default: "select select-default",
    filled: "select select-filled",
    outlined: "select select-outlined",
};

const classesBySize: Record<NonNullable<SelectProps["size"]>, string> = {
    sm: "select-sm",
    md: "select-md",
    lg: "select-lg",
};

export const Select = React.forwardRef<HTMLSelectElement, SelectProps>(
    ({
        options,
        label,
        error,
        helperText,
        variant = "default",
        size = "md",
        placeholder,
        clearable = false,
        onClear,
        className,
        id,
        value,
        ...rest
    }, ref) => {
        const selectId = id || React.useId();
        const errorId = error ? `${selectId}-error` : undefined;
        const helperTextId = helperText ? `${selectId}-helper` : undefined;

        const classes = `${classesByVariant[variant]} ${classesBySize[size]} ${error ? "select-error" : ""
            } ${className || ""}`.trim();

        const handleClear = (e: React.MouseEvent) => {
            e.preventDefault();
            e.stopPropagation();
            if (onClear) {
                onClear();
            }
        };

        const hasValue = value !== undefined && value !== "";
        const showClearButton = clearable && hasValue && !rest.disabled;

        return (
            <div className="select-wrapper">
                {label && (
                    <label htmlFor={selectId} className="select-label">
                        {label}
                    </label>
                )}

                <div className="select-container">
                    <select
                        {...rest}
                        ref={ref}
                        id={selectId}
                        className={classes}
                        value={value}
                        aria-invalid={error ? true : undefined}
                        aria-describedby={[errorId, helperTextId].filter(Boolean).join(" ") || undefined}
                    >
                        {placeholder && (
                            <option value="" disabled hidden>
                                {placeholder}
                            </option>
                        )}
                        {options.map((option) => (
                            <option
                                key={option.value}
                                value={option.value}
                                disabled={option.disabled}
                            >
                                {option.label}
                            </option>
                        ))}
                    </select>

                    <div className="select-icons">
                        {showClearButton && (
                            <button
                                type="button"
                                className="select-clear"
                                onClick={handleClear}
                                aria-label="Clear selection"
                                tabIndex={-1}
                            >
                                ×
                            </button>
                        )}
                        <div className="select-chevron" aria-hidden="true">
                            ▼
                        </div>
                    </div>
                </div>

                {error && (
                    <div id={errorId} className="select-error-text" role="alert">
                        {error}
                    </div>
                )}
                {helperText && !error && (
                    <div id={helperTextId} className="select-helper-text">
                        {helperText}
                    </div>
                )}
            </div>
        );
    }
);
Select.displayName = "Select";