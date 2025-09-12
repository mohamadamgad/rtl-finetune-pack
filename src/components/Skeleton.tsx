import * as React from "react";

type SkeletonVariant = "text" | "circular" | "rectangular";

export interface SkeletonProps extends React.HTMLAttributes<HTMLDivElement> {
    variant?: SkeletonVariant;
    width?: string | number;
    height?: string | number;
    animation?: "pulse" | "wave" | "none";
}

const classesByVariant: Record<SkeletonVariant, string> = {
    text: "skeleton skeleton-text",
    circular: "skeleton skeleton-circular",
    rectangular: "skeleton skeleton-rectangular",
};

const classesByAnimation: Record<NonNullable<SkeletonProps["animation"]>, string> = {
    pulse: "skeleton-pulse",
    wave: "skeleton-wave",
    none: "",
};

export const Skeleton = React.forwardRef<HTMLDivElement, SkeletonProps>(
    ({ variant = "text", width, height, animation = "pulse", className, style, ...rest }, ref) => {
        const classes = `${classesByVariant[variant]} ${classesByAnimation[animation]} ${className || ""}`.trim();

        const skeletonStyle: React.CSSProperties = {
            ...style,
            ...(width && { width: typeof width === "number" ? `${width}px` : width }),
            ...(height && { height: typeof height === "number" ? `${height}px` : height }),
        };

        return (
            <div
                {...rest}
                ref={ref}
                className={classes}
                style={skeletonStyle}
                aria-hidden="true"
            />
        );
    }
);
Skeleton.displayName = "Skeleton";