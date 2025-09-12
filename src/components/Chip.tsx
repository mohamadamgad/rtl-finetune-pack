import * as React from "react";

type ChipVariant = "default" | "outlined" | "filled";
type ChipSize = "sm" | "md" | "lg";

export interface ChipProps extends React.HTMLAttributes<HTMLDivElement> {
    label: string;
    variant?: ChipVariant;
    size?: ChipSize;
    deletable?: boolean;
    onDelete?: () => void;
    disabled?: boolean;
    icon?: React.ReactNode;
    clickable?: boolean;
}

const classesByVariant: Record<ChipVariant, string> = {
    default: "chip chip-default",
    outlined: "chip chip-outlined",
    filled: "chip chip-filled",
};

const classesBySize: Record<ChipSize, string> = {
    sm: "chip-sm",
    md: "chip-md",
    lg: "chip-lg",
};

export const Chip = React.forwardRef<HTMLDivElement, ChipProps>(
    ({
        label,
        variant = "default",
        size = "md",
        deletable = false,
        onDelete,
        disabled = false,
        icon,
        clickable = false,
        className,
        onClick,
        ...rest
    }, ref) => {
        const classes = `${classesByVariant[variant]} ${classesBySize[size]} ${disabled ? "chip-disabled" : ""
            } ${clickable ? "chip-clickable" : ""} ${className || ""}`.trim();

        const handleDelete = (e: React.MouseEvent) => {
            e.stopPropagation();
            if (onDelete && !disabled) {
                onDelete();
            }
        };

        const handleClick = (e: React.MouseEvent<HTMLDivElement>) => {
            if (!disabled && clickable && onClick) {
                onClick(e);
            }
        };

        const handleKeyDown = (e: React.KeyboardEvent) => {
            if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                if (!disabled && clickable && onClick) {
                    onClick(e as any);
                }
            }
            if (e.key === "Delete" || e.key === "Backspace") {
                if (deletable && onDelete && !disabled) {
                    onDelete();
                }
            }
        };

        return (
            <div
                {...rest}
                ref={ref}
                className={classes}
                onClick={handleClick}
                onKeyDown={handleKeyDown}
                tabIndex={clickable && !disabled ? 0 : undefined}
                role={clickable ? "button" : undefined}
                aria-disabled={disabled}
            >
                {icon && <span className="chip-icon">{icon}</span>}
                <span className="chip-label">{label}</span>
                {deletable && (
                    <button
                        type="button"
                        className="chip-delete"
                        onClick={handleDelete}
                        disabled={disabled}
                        aria-label={`Remove ${label}`}
                    >
                        ×
                    </button>
                )}
            </div>
        );
    }
);
Chip.displayName = "Chip";