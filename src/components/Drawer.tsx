import * as React from "react";

export interface DrawerProps extends React.HTMLAttributes<HTMLDivElement> {
    open: boolean;
    onClose: () => void;
    placement?: "left" | "right" | "top" | "bottom";
    size?: "sm" | "md" | "lg" | "xl" | "full";
    closable?: boolean;
    maskClosable?: boolean;
    showMask?: boolean;
    title?: string;
    footer?: React.ReactNode;
    children: React.ReactNode;
}

const classesByPlacement: Record<NonNullable<DrawerProps["placement"]>, string> = {
    left: "drawer-left",
    right: "drawer-right",
    top: "drawer-top",
    bottom: "drawer-bottom",
};

const classesBySize: Record<NonNullable<DrawerProps["size"]>, string> = {
    sm: "drawer-sm",
    md: "drawer-md",
    lg: "drawer-lg",
    xl: "drawer-xl",
    full: "drawer-full",
};

export const Drawer = React.forwardRef<HTMLDivElement, DrawerProps>(
    ({
        open,
        onClose,
        placement = "right",
        size = "md",
        closable = true,
        maskClosable = true,
        showMask = true,
        title,
        footer,
        children,
        className,
        ...rest
    }, ref) => {
        const drawerId = React.useId();

        // Handle ESC key
        React.useEffect(() => {
            const handleEscKey = (e: KeyboardEvent) => {
                if (e.key === "Escape" && open && closable) {
                    onClose();
                }
            };

            if (open) {
                document.addEventListener("keydown", handleEscKey);
                // Prevent body scroll when drawer is open
                document.body.style.overflow = "hidden";
            }

            return () => {
                document.removeEventListener("keydown", handleEscKey);
                document.body.style.overflow = "";
            };
        }, [open, closable, onClose]);

        // Focus management
        React.useEffect(() => {
            if (open) {
                const drawerElement = document.getElementById(drawerId);
                if (drawerElement) {
                    drawerElement.focus();
                }
            }
        }, [open, drawerId]);

        const handleMaskClick = (e: React.MouseEvent) => {
            if (e.target === e.currentTarget && maskClosable) {
                onClose();
            }
        };

        const classes = `drawer ${classesByPlacement[placement]} ${classesBySize[size]} ${open ? "drawer-open" : "drawer-closed"
            } ${className || ""}`.trim();

        if (!open) {
            return null;
        }

        return (
            <div
                className="drawer-wrapper"
                role="dialog"
                aria-modal="true"
                aria-labelledby={title ? `${drawerId}-title` : undefined}
            >
                {showMask && (
                    <div
                        className="drawer-mask"
                        onClick={handleMaskClick}
                        aria-hidden="true"
                    />
                )}

                <div
                    {...rest}
                    ref={ref}
                    id={drawerId}
                    className={classes}
                    tabIndex={-1}
                    role="dialog"
                    aria-modal="true"
                >
                    {(title || closable) && (
                        <div className="drawer-header">
                            {title && (
                                <h2 id={`${drawerId}-title`} className="drawer-title">
                                    {title}
                                </h2>
                            )}
                            {closable && (
                                <button
                                    type="button"
                                    className="drawer-close"
                                    onClick={onClose}
                                    aria-label="Close drawer"
                                >
                                    ×
                                </button>
                            )}
                        </div>
                    )}

                    <div className="drawer-body">
                        {children}
                    </div>

                    {footer && (
                        <div className="drawer-footer">
                            {footer}
                        </div>
                    )}
                </div>
            </div>
        );
    }
);
Drawer.displayName = "Drawer";