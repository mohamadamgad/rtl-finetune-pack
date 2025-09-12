import * as React from "react";

export interface PaginationProps extends React.HTMLAttributes<HTMLElement> {
    currentPage: number;
    totalPages: number;
    onPageChange: (page: number) => void;
    showFirstLast?: boolean;
    showPrevNext?: boolean;
    siblingCount?: number;
    size?: "sm" | "md" | "lg";
    variant?: "default" | "outlined" | "minimal";
    disabled?: boolean;
}

const classesBySize: Record<NonNullable<PaginationProps["size"]>, string> = {
    sm: "pagination pagination-sm",
    md: "pagination pagination-md",
    lg: "pagination pagination-lg",
};

const classesByVariant: Record<NonNullable<PaginationProps["variant"]>, string> = {
    default: "pagination-default",
    outlined: "pagination-outlined",
    minimal: "pagination-minimal",
};

export const Pagination = React.forwardRef<HTMLElement, PaginationProps>(
    ({
        currentPage,
        totalPages,
        onPageChange,
        showFirstLast = true,
        showPrevNext = true,
        siblingCount = 1,
        size = "md",
        variant = "default",
        disabled = false,
        className,
        ...rest
    }, ref) => {
        const classes = `${classesBySize[size]} ${classesByVariant[variant]} ${className || ""}`.trim();

        const getPageNumbers = () => {
            const totalNumbers = siblingCount * 2 + 3; // Current + siblings + first/last
            const totalBlocks = totalNumbers + 2; // Including ellipsis

            if (totalPages > totalBlocks) {
                const startPage = Math.max(2, currentPage - siblingCount);
                const endPage = Math.min(totalPages - 1, currentPage + siblingCount);

                const pages = [];
                pages.push(1);

                if (startPage > 2) {
                    pages.push("...");
                }

                for (let i = startPage; i <= endPage; i++) {
                    pages.push(i);
                }

                if (endPage < totalPages - 1) {
                    pages.push("...");
                }

                pages.push(totalPages);
                return pages;
            }

            return Array.from({ length: totalPages }, (_, i) => i + 1);
        };

        const handlePageChange = (page: number | string) => {
            if (typeof page === "number" && !disabled) {
                onPageChange(page);
            }
        };

        const pageNumbers = getPageNumbers();
        const isFirstPage = currentPage === 1;
        const isLastPage = currentPage === totalPages;

        return (
            <nav {...rest} ref={ref} className={classes} aria-label="Pagination navigation">
                <ul className="pagination-list">
                    {showFirstLast && (
                        <li className="pagination-item">
                            <button
                                type="button"
                                className={`pagination-button pagination-first ${isFirstPage ? "pagination-disabled" : ""}`}
                                onClick={() => handlePageChange(1)}
                                disabled={disabled || isFirstPage}
                                aria-label="Go to first page"
                            >
                                «
                            </button>
                        </li>
                    )}

                    {showPrevNext && (
                        <li className="pagination-item">
                            <button
                                type="button"
                                className={`pagination-button pagination-prev ${isFirstPage ? "pagination-disabled" : ""}`}
                                onClick={() => handlePageChange(currentPage - 1)}
                                disabled={disabled || isFirstPage}
                                aria-label="Go to previous page"
                            >
                                ‹
                            </button>
                        </li>
                    )}

                    {pageNumbers.map((page, index) => (
                        <li key={index} className="pagination-item">
                            {page === "..." ? (
                                <span className="pagination-ellipsis" aria-hidden="true">
                                    ...
                                </span>
                            ) : (
                                <button
                                    type="button"
                                    className={`pagination-button pagination-page ${page === currentPage ? "pagination-active" : ""
                                        }`}
                                    onClick={() => handlePageChange(page)}
                                    disabled={disabled}
                                    aria-label={`Go to page ${page}`}
                                    aria-current={page === currentPage ? "page" : undefined}
                                >
                                    {page}
                                </button>
                            )}
                        </li>
                    ))}

                    {showPrevNext && (
                        <li className="pagination-item">
                            <button
                                type="button"
                                className={`pagination-button pagination-next ${isLastPage ? "pagination-disabled" : ""}`}
                                onClick={() => handlePageChange(currentPage + 1)}
                                disabled={disabled || isLastPage}
                                aria-label="Go to next page"
                            >
                                ›
                            </button>
                        </li>
                    )}

                    {showFirstLast && (
                        <li className="pagination-item">
                            <button
                                type="button"
                                className={`pagination-button pagination-last ${isLastPage ? "pagination-disabled" : ""}`}
                                onClick={() => handlePageChange(totalPages)}
                                disabled={disabled || isLastPage}
                                aria-label="Go to last page"
                            >
                                »
                            </button>
                        </li>
                    )}
                </ul>
            </nav>
        );
    }
);
Pagination.displayName = "Pagination";