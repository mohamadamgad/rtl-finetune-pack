import * as React from "react";

export interface DividerProps extends React.HTMLAttributes<HTMLHRElement> {
  label?: string;
}

export const Divider = React.forwardRef<HTMLHRElement, DividerProps>(
  ({ label, className, ...rest }, ref) => {
    const classes = ["divider", className].filter(Boolean).join(" ");

    if (label) {
      return (
        <div className="divider-with-label">
          <hr {...rest} ref={ref} className={classes} />
          <span className="divider-label">{label}</span>
        </div>
      );
    }

    return (
      <hr
        {...rest}
        ref={ref}
        className={classes}
      />
    );
  }
);
Divider.displayName = "Divider";