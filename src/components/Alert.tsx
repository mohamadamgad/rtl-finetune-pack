import * as React from "react";

type AlertVariant = "info" | "success" | "warning" | "error";

export interface AlertProps extends React.HTMLAttributes<HTMLDivElement> {
    variant?: AlertVariant;
    title?: string;
    closable?: boolean;
    onClose?: () => void;
    icon?: React.ReactNode;
}

const classesByVariant: Record<AlertVariant, string> = {
    info: "alert alert-info",
    success: "alert alert-success",
    warning: "alert alert-warning",
    error: "alert alert-error",
};

export const Alert = React.forwardRef<HTMLDivElement, AlertProps>(
    ({ variant = "info", title, closable = false, onClose, icon, className, children, ...rest }, ref) => {
        const classes = `${classesByVariant[variant]} ${className || ""}`.trim();

        return (
            <div
                {...rest}
                ref={ref}
                className={classes}
                role="alert"
            >
                <div className="alert-content">
                    {icon && <div className="alert-icon">{icon}</div>}
                    <div className="alert-body">
                        {title && <div className="alert-title">{title}</div>}
                        {children && <div className="alert-message">{children}</div>}
                    </div>
                    {closable && (
                        <button
                            className="alert-close"
                            onClick={onClose}
                            aria-label="Close alert"
                            type="button"
                        >
                            ×
                        </button>
                    )}
                </div>
            </div>
        );
    }
);
Alert.displayName = "Alert";