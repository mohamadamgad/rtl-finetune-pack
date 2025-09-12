import * as React from "react";

type BadgeVariant = "default" | "success" | "warning" | "error" | "info";
type BadgeSize = "sm" | "md" | "lg";

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
    variant?: BadgeVariant;
    size?: BadgeSize;
    children: React.ReactNode;
}

const classesByVariant: Record<BadgeVariant, string> = {
    default: "badge badge-default",
    success: "badge badge-success",
    warning: "badge badge-warning",
    error: "badge badge-error",
    info: "badge badge-info",
};

const classesBySize: Record<BadgeSize, string> = {
    sm: "badge-sm",
    md: "badge-md",
    lg: "badge-lg",
};

export const Badge = React.forwardRef<HTMLSpanElement, BadgeProps>(
    ({ variant = "default", size = "md", className, children, ...rest }, ref) => {
        const classes = `${classesByVariant[variant]} ${classesBySize[size]} ${className || ""}`.trim();

        return (
            <span
                {...rest}
                ref={ref}
                className={classes}
            >
                {children}
            </span>
        );
    }
);
Badge.displayName = "Badge";