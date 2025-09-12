import * as React from "react";

type TooltipPlacement = "top" | "bottom" | "left" | "right";

export interface TooltipProps {
    content: React.ReactNode;
    placement?: TooltipPlacement;
    delay?: number;
    children: React.ReactElement;
}

export const Tooltip: React.FC<TooltipProps> = ({
    content,
    placement = "top",
    delay = 500,
    children
}) => {
    const [isVisible, setIsVisible] = React.useState(false);
    const timeoutRef = React.useRef<NodeJS.Timeout>();
    const tooltipId = React.useId();

    const showTooltip = () => {
        clearTimeout(timeoutRef.current);
        timeoutRef.current = setTimeout(() => {
            setIsVisible(true);
        }, delay);
    };

    const hideTooltip = () => {
        clearTimeout(timeoutRef.current);
        setIsVisible(false);
    };

    React.useEffect(() => {
        return () => {
            clearTimeout(timeoutRef.current);
        };
    }, []);

    const child = React.cloneElement(children, {
        onMouseEnter: showTooltip,
        onMouseLeave: hideTooltip,
        onFocus: showTooltip,
        onBlur: hideTooltip,
        'aria-describedby': isVisible ? tooltipId : undefined,
    });

    return (
        <div className="tooltip-container">
            {child}
            {isVisible && (
                <div
                    id={tooltipId}
                    role="tooltip"
                    className={`tooltip tooltip-${placement}`}
                >
                    {content}
                </div>
            )}
        </div>
    );
};