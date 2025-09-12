import * as React from "react";

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
    variant?: "default" | "outlined" | "elevated";
    padding?: "none" | "sm" | "md" | "lg";
}

const classesByVariant: Record<NonNullable<CardProps["variant"]>, string> = {
    default: "card card-default",
    outlined: "card card-outlined",
    elevated: "card card-elevated",
};

const classesByPadding: Record<NonNullable<CardProps["padding"]>, string> = {
    none: "",
    sm: "card-padding-sm",
    md: "card-padding-md",
    lg: "card-padding-lg",
};

export const Card = React.forwardRef<HTMLDivElement, CardProps>(
    ({ variant = "default", padding = "md", className, children, ...rest }, ref) => {
        const classes = `${classesByVariant[variant]} ${classesByPadding[padding]} ${className || ""}`.trim();

        return (
            <div
                {...rest}
                ref={ref}
                className={classes}
            >
                {children}
            </div>
        );
    }
);
Card.displayName = "Card";