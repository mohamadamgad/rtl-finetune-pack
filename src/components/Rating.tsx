import * as React from "react";

export interface RatingProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "onChange"> {
    value: number;
    max?: number;
    readOnly?: boolean;
    onChange?: (value: number) => void;
    size?: "sm" | "md" | "lg";
    icon?: React.ReactNode;
    emptyIcon?: React.ReactNode;
}

const classesBySize: Record<NonNullable<RatingProps["size"]>, string> = {
    sm: "rating rating-sm",
    md: "rating rating-md",
    lg: "rating rating-lg",
};

export const Rating = React.forwardRef<HTMLDivElement, RatingProps>(
    ({
        value,
        max = 5,
        readOnly = false,
        onChange,
        size = "md",
        icon = "★",
        emptyIcon = "☆",
        className,
        ...rest
    }, ref) => {
        const [hoverValue, setHoverValue] = React.useState<number | null>(null);
        const classes = `${classesBySize[size]} ${readOnly ? "rating-readonly" : ""} ${className || ""}`.trim();

        const handleClick = (newValue: number) => {
            if (!readOnly && onChange) {
                onChange(newValue);
            }
        };

        const handleKeyDown = (event: React.KeyboardEvent, index: number) => {
            if (readOnly) return;

            switch (event.key) {
                case "ArrowRight":
                case "ArrowUp":
                    event.preventDefault();
                    if (onChange && index < max) {
                        onChange(index + 1);
                    }
                    break;
                case "ArrowLeft":
                case "ArrowDown":
                    event.preventDefault();
                    if (onChange && index > 1) {
                        onChange(index - 1);
                    }
                    break;
                case "Home":
                    event.preventDefault();
                    if (onChange) {
                        onChange(1);
                    }
                    break;
                case "End":
                    event.preventDefault();
                    if (onChange) {
                        onChange(max);
                    }
                    break;
            }
        };

        return (
            <div
                {...rest}
                ref={ref}
                className={classes}
                role="radiogroup"
                aria-label="Rating"
            >
                {Array.from({ length: max }, (_, index) => {
                    const starValue = index + 1;
                    const isActive = starValue <= (hoverValue ?? value);

                    return (
                        <button
                            key={index}
                            type="button"
                            className={`rating-star ${isActive ? "rating-star-active" : ""}`}
                            onClick={() => handleClick(starValue)}
                            onMouseEnter={() => !readOnly && setHoverValue(starValue)}
                            onMouseLeave={() => !readOnly && setHoverValue(null)}
                            onKeyDown={(e) => handleKeyDown(e, starValue)}
                            disabled={readOnly}
                            role="radio"
                            aria-checked={starValue === value}
                            aria-label={`${starValue} star${starValue !== 1 ? "s" : ""}`}
                        >
                            {isActive ? icon : emptyIcon}
                        </button>
                    );
                })}
            </div>
        );
    }
);
Rating.displayName = "Rating";