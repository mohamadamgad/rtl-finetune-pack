import * as React from "react";

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
    label?: string;
    error?: string;
    helperText?: string;
    variant?: "default" | "filled" | "outlined";
}

const classesByVariant: Record<NonNullable<InputProps["variant"]>, string> = {
    default: "input input-default",
    filled: "input input-filled",
    outlined: "input input-outlined",
};

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
    ({ label, error, helperText, variant = "default", className, id, ...rest }, ref) => {
        const inputId = id || React.useId();
        const errorId = error ? `${inputId}-error` : undefined;
        const helperTextId = helperText ? `${inputId}-helper` : undefined;

        const classes = `${classesByVariant[variant]} ${error ? "input-error" : ""} ${className || ""}`.trim();

        return (
            <div className="input-wrapper">
                {label && (
                    <label htmlFor={inputId} className="input-label">
                        {label}
                    </label>
                )}
                <input
                    {...rest}
                    ref={ref}
                    id={inputId}
                    className={classes}
                    aria-invalid={error ? true : undefined}
                    aria-describedby={[errorId, helperTextId].filter(Boolean).join(" ") || undefined}
                />
                {error && (
                    <div id={errorId} className="input-error-text" role="alert">
                        {error}
                    </div>
                )}
                {helperText && !error && (
                    <div id={helperTextId} className="input-helper-text">
                        {helperText}
                    </div>
                )}
            </div>
        );
    }
);
Input.displayName = "Input";