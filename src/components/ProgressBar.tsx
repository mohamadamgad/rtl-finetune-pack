import * as React from "react";

export interface ProgressBarProps extends React.HTMLAttributes<HTMLDivElement> {
    value: number;
    max?: number;
    size?: "sm" | "md" | "lg";
    variant?: "default" | "success" | "warning" | "error";
    showLabel?: boolean;
    label?: string;
}

const classesBySize: Record<NonNullable<ProgressBarProps["size"]>, string> = {
    sm: "progress progress-sm",
    md: "progress progress-md",
    lg: "progress progress-lg",
};

const classesByVariant: Record<NonNullable<ProgressBarProps["variant"]>, string> = {
    default: "progress-default",
    success: "progress-success",
    warning: "progress-warning",
    error: "progress-error",
};

export const ProgressBar = React.forwardRef<HTMLDivElement, ProgressBarProps>(
    ({
        value,
        max = 100,
        size = "md",
        variant = "default",
        showLabel = false,
        label,
        className,
        ...rest
    }, ref) => {
        const percentage = Math.min(Math.max((value / max) * 100, 0), 100);
        const classes = `${classesBySize[size]} ${classesByVariant[variant]} ${className || ""}`.trim();

        return (
            <div
                {...rest}
                ref={ref}
                className={classes}
                role="progressbar"
                aria-valuenow={value}
                aria-valuemin={0}
                aria-valuemax={max}
                aria-label={label}
            >
                <div
                    className="progress-bar"
                    style={{ width: `${percentage}%` }}
                />
                {showLabel && (
                    <span className="progress-label">
                        {label || `${Math.round(percentage)}%`}
                    </span>
                )}
            </div>
        );
    }
);
ProgressBar.displayName = "ProgressBar";