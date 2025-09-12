import * as React from "react";

type AvatarSize = "sm" | "md" | "lg" | "xl";

export interface AvatarProps extends React.HTMLAttributes<HTMLDivElement> {
    src?: string;
    alt?: string;
    size?: AvatarSize;
    fallback?: string;
}

const classesBySize: Record<AvatarSize, string> = {
    sm: "avatar avatar-sm",
    md: "avatar avatar-md",
    lg: "avatar avatar-lg",
    xl: "avatar avatar-xl",
};

export const Avatar = React.forwardRef<HTMLDivElement, AvatarProps>(
    ({ src, alt = "", size = "md", fallback, className, ...rest }, ref) => {
        const [imageError, setImageError] = React.useState(false);
        const classes = `${classesBySize[size]} ${className || ""}`.trim();

        const handleImageError = () => {
            setImageError(true);
        };

        React.useEffect(() => {
            setImageError(false);
        }, [src]);

        return (
            <div
                {...rest}
                ref={ref}
                className={classes}
                role="img"
                aria-label={alt}
            >
                {src && !imageError ? (
                    <img
                        src={src}
                        alt={alt}
                        onError={handleImageError}
                    />
                ) : (
                    <div className="avatar-fallback">
                        {fallback || alt.charAt(0).toUpperCase() || "?"}
                    </div>
                )}
            </div>
        );
    }
);
Avatar.displayName = "Avatar";