import * as React from "react";

export interface TimelineItem {
    id: string;
    title: string;
    description?: string;
    timestamp?: string;
    icon?: React.ReactNode;
    variant?: "default" | "success" | "warning" | "error" | "info";
    content?: React.ReactNode;
}

export interface TimelineProps extends React.HTMLAttributes<HTMLDivElement> {
    items: TimelineItem[];
    orientation?: "vertical" | "horizontal";
    alternate?: boolean;
    size?: "sm" | "md" | "lg";
}

const classesBySize: Record<NonNullable<TimelineProps["size"]>, string> = {
    sm: "timeline-sm",
    md: "timeline-md",
    lg: "timeline-lg",
};

const classesByItemVariant: Record<NonNullable<TimelineItem["variant"]>, string> = {
    default: "timeline-item-default",
    success: "timeline-item-success",
    warning: "timeline-item-warning",
    error: "timeline-item-error",
    info: "timeline-item-info",
};

export const Timeline = React.forwardRef<HTMLDivElement, TimelineProps>(
    ({
        items,
        orientation = "vertical",
        alternate = false,
        size = "md",
        className,
        ...rest
    }, ref) => {
        const classes = `timeline timeline-${orientation} ${alternate ? "timeline-alternate" : ""
            } ${classesBySize[size]} ${className || ""}`.trim();

        return (
            <div {...rest} ref={ref} className={classes} role="list">
                {items.map((item, index) => {
                    const isLast = index === items.length - 1;
                    const itemVariant = item.variant || "default";
                    const isAlternate = alternate && index % 2 === 1;

                    return (
                        <div
                            key={item.id}
                            className={`timeline-item ${classesByItemVariant[itemVariant]} ${isAlternate ? "timeline-item-alternate" : ""
                                }`}
                            role="listitem"
                        >
                            {/* Timeline dot and connector */}
                            <div className="timeline-separator">
                                <div className={`timeline-dot timeline-dot-${itemVariant}`}>
                                    {item.icon || <div className="timeline-dot-inner" />}
                                </div>
                                {!isLast && (
                                    <div className="timeline-connector" />
                                )}
                            </div>

                            {/* Timeline content */}
                            <div className="timeline-content">
                                <div className="timeline-header">
                                    <h3 className="timeline-title">{item.title}</h3>
                                    {item.timestamp && (
                                        <time className="timeline-timestamp" dateTime={item.timestamp}>
                                            {item.timestamp}
                                        </time>
                                    )}
                                </div>

                                {item.description && (
                                    <p className="timeline-description">{item.description}</p>
                                )}

                                {item.content && (
                                    <div className="timeline-item-content">
                                        {item.content}
                                    </div>
                                )}
                            </div>
                        </div>
                    );
                })}
            </div>
        );
    }
);
Timeline.displayName = "Timeline";