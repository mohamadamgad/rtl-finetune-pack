import * as React from "react";

export interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
    label?: string;
    error?: string;
    helperText?: string;
    variant?: "default" | "filled" | "outlined";
    resize?: "none" | "vertical" | "horizontal" | "both";
    autoResize?: boolean;
    maxLength?: number;
    showCharacterCount?: boolean;
}

const classesByVariant: Record<NonNullable<TextareaProps["variant"]>, string> = {
    default: "textarea textarea-default",
    filled: "textarea textarea-filled",
    outlined: "textarea textarea-outlined",
};

const classesByResize: Record<NonNullable<TextareaProps["resize"]>, string> = {
    none: "textarea-resize-none",
    vertical: "textarea-resize-vertical",
    horizontal: "textarea-resize-horizontal",
    both: "textarea-resize-both",
};

export const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
    ({
        label,
        error,
        helperText,
        variant = "default",
        resize = "vertical",
        autoResize = false,
        maxLength,
        showCharacterCount = false,
        className,
        id,
        value,
        onChange,
        ...rest
    }, ref) => {
        const textareaRef = React.useRef<HTMLTextAreaElement>(null);
        const combinedRef = React.useMemo(
            () => ref || textareaRef,
            [ref]
        );

        const textareaId = id || React.useId();
        const errorId = error ? `${textareaId}-error` : undefined;
        const helperTextId = helperText ? `${textareaId}-helper` : undefined;
        const characterCountId = showCharacterCount ? `${textareaId}-count` : undefined;

        const classes = `${classesByVariant[variant]} ${classesByResize[resize]} ${error ? "textarea-error" : ""
            } ${className || ""}`.trim();

        const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
            if (onChange) {
                onChange(e);
            }

            if (autoResize && combinedRef && "current" in combinedRef && combinedRef.current) {
                const textarea = combinedRef.current;
                textarea.style.height = "auto";
                textarea.style.height = `${textarea.scrollHeight}px`;
            }
        };

        React.useEffect(() => {
            if (autoResize && combinedRef && "current" in combinedRef && combinedRef.current) {
                const textarea = combinedRef.current;
                textarea.style.height = "auto";
                textarea.style.height = `${textarea.scrollHeight}px`;
            }
        }, [value, autoResize, combinedRef]);

        const currentLength = typeof value === "string" ? value.length : 0;
        const isOverLimit = maxLength ? currentLength > maxLength : false;

        return (
            <div className="textarea-wrapper">
                {label && (
                    <label htmlFor={textareaId} className="textarea-label">
                        {label}
                    </label>
                )}

                <textarea
                    {...rest}
                    ref={combinedRef}
                    id={textareaId}
                    className={classes}
                    value={value}
                    maxLength={maxLength}
                    onChange={handleChange}
                    aria-invalid={error ? true : undefined}
                    aria-describedby={[errorId, helperTextId, characterCountId].filter(Boolean).join(" ") || undefined}
                />

                <div className="textarea-footer">
                    {showCharacterCount && maxLength && (
                        <div
                            id={characterCountId}
                            className={`textarea-character-count ${isOverLimit ? "textarea-over-limit" : ""}`}
                        >
                            {currentLength}/{maxLength}
                        </div>
                    )}
                </div>

                {error && (
                    <div id={errorId} className="textarea-error-text" role="alert">
                        {error}
                    </div>
                )}
                {helperText && !error && (
                    <div id={helperTextId} className="textarea-helper-text">
                        {helperText}
                    </div>
                )}
            </div>
        );
    }
);
Textarea.displayName = "Textarea";