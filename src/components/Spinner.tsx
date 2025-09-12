import * as React from "react";

type SpinnerSize = "sm" | "md" | "lg";

export interface SpinnerProps extends React.HTMLAttributes<HTMLDivElement> {
    size?: SpinnerSize;
    label?: string;
}

const classesBySize: Record<SpinnerSize, string> = {
    sm: "spinner spinner-sm",
    md: "spinner spinner-md",
    lg: "spinner spinner-lg",
};

export const Spinner = React.forwardRef<HTMLDivElement, SpinnerProps>(
    ({ size = "md", label = "Loading", className, ...rest }, ref) => {
        const classes = `${classesBySize[size]} ${className || ""}`.trim();

        return (
            <div
                {...rest}
                ref={ref}
                className={classes}
                role="status"
                aria-label={label}
            >
                <div className="spinner-circle" />
                <span className="sr-only">{label}</span>
            </div>
        );
    }
);
Spinner.displayName = "Spinner";