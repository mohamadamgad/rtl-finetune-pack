import * as React from "react";

export interface ToggleProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "size"> {
    label?: string;
    helperText?: string;
    size?: "sm" | "md" | "lg";
    variant?: "default" | "success" | "warning" | "danger";
    labelPosition?: "left" | "right";
    showLabels?: boolean;
    onLabel?: string;
    offLabel?: string;
}

const classesBySize: Record<NonNullable<ToggleProps["size"]>, string> = {
    sm: "toggle-sm",
    md: "toggle-md",
    lg: "toggle-lg",
};

const classesByVariant: Record<NonNullable<ToggleProps["variant"]>, string> = {
    default: "toggle-default",
    success: "toggle-success",
    warning: "toggle-warning",
    danger: "toggle-danger",
};

export const Toggle = React.forwardRef<HTMLInputElement, ToggleProps>(
    ({
        label,
        helperText,
        size = "md",
        variant = "default",
        labelPosition = "right",
        showLabels = false,
        onLabel = "On",
        offLabel = "Off",
        className,
        disabled,
        checked,
        id,
        ...rest
    }, ref) => {
        const toggleId = id || React.useId();
        const helperTextId = helperText ? `${toggleId}-helper` : undefined;

        const toggleClasses = `toggle ${classesBySize[size]} ${classesByVariant[variant]} ${disabled ? "toggle-disabled" : ""
            } ${className || ""}`.trim();

        const toggleElement = (
            <div className={toggleClasses}>
                <input
                    {...rest}
                    ref={ref}
                    type="checkbox"
                    id={toggleId}
                    className="toggle-input"
                    disabled={disabled}
                    checked={checked}
                    aria-describedby={helperTextId}
                />
                <div className="toggle-track">
                    <div className="toggle-thumb" />
                    {showLabels && (
                        <>
                            <span className="toggle-label-on" aria-hidden="true">
                                {onLabel}
                            </span>
                            <span className="toggle-label-off" aria-hidden="true">
                                {offLabel}
                            </span>
                        </>
                    )}
                </div>
            </div>
        );

        if (!label && !helperText) {
            return toggleElement;
        }

        return (
            <div className="toggle-wrapper">
                <div className={`toggle-container toggle-label-${labelPosition}`}>
                    {label && labelPosition === "left" && (
                        <label htmlFor={toggleId} className="toggle-label">
                            {label}
                        </label>
                    )}
                    {toggleElement}
                    {label && labelPosition === "right" && (
                        <label htmlFor={toggleId} className="toggle-label">
                            {label}
                        </label>
                    )}
                </div>
                {helperText && (
                    <div id={helperTextId} className="toggle-helper-text">
                        {helperText}
                    </div>
                )}
            </div>
        );
    }
);
Toggle.displayName = "Toggle";