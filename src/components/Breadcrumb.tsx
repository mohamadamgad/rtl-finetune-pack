import * as React from "react";

export interface BreadcrumbItem {
    label: string;
    href?: string;
    onClick?: () => void;
}

export interface BreadcrumbProps extends React.HTMLAttributes<HTMLElement> {
    items: BreadcrumbItem[];
    separator?: React.ReactNode;
    maxItems?: number;
}

export const Breadcrumb = React.forwardRef<HTMLElement, BreadcrumbProps>(
    ({ items, separator = "/", maxItems, className, ...rest }, ref) => {
        const classes = `breadcrumb ${className || ""}`.trim();

        const displayItems = maxItems && items.length > maxItems
            ? [
                items[0],
                { label: "...", href: undefined, onClick: undefined },
                ...items.slice(-(maxItems - 2))
            ]
            : items;

        return (
            <nav {...rest} ref={ref} className={classes} aria-label="Breadcrumb">
                <ol className="breadcrumb-list">
                    {displayItems.map((item, index) => {
                        const isLast = index === displayItems.length - 1;
                        const isEllipsis = item.label === "...";

                        return (
                            <li key={index} className="breadcrumb-item">
                                {isEllipsis ? (
                                    <span className="breadcrumb-ellipsis" aria-hidden="true">
                                        {item.label}
                                    </span>
                                ) : isLast ? (
                                    <span className="breadcrumb-current" aria-current="page">
                                        {item.label}
                                    </span>
                                ) : item.href ? (
                                    <a href={item.href} className="breadcrumb-link">
                                        {item.label}
                                    </a>
                                ) : (
                                    <button
                                        type="button"
                                        className="breadcrumb-button"
                                        onClick={item.onClick}
                                    >
                                        {item.label}
                                    </button>
                                )}
                                {!isLast && (
                                    <span className="breadcrumb-separator" aria-hidden="true">
                                        {separator}
                                    </span>
                                )}
                            </li>
                        );
                    })}
                </ol>
            </nav>
        );
    }
);
Breadcrumb.displayName = "Breadcrumb";