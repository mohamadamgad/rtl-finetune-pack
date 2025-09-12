import * as React from "react";

export interface CheckboxProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'type'> {
  label?: string;
  error?: string;
}

export const Checkbox = React.forwardRef<HTMLInputElement, CheckboxProps>(
  ({ label, error, className, ...rest }, ref) => {
    const classes = [
      "checkbox",
      error && "checkbox-error",
      className
    ].filter(Boolean).join(" ");

    return (
      <div className={classes}>
        <label className="checkbox-label">
          <input
            {...rest}
            ref={ref}
            type="checkbox"
            className="checkbox-input"
          />
          {label && <span className="checkbox-text">{label}</span>}
        </label>
        {error && (
          <div className="checkbox-error-text">
            {error}
          </div>
        )}
      </div>
    );
  }
);
Checkbox.displayName = "Checkbox";