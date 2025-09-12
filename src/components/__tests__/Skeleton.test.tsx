import { render, screen } from "@testing-library/react";
import { Skeleton } from "../Skeleton";

test("renders with default classes", () => {
    render(<Skeleton data-testid="skeleton" />);
    const skeleton = screen.getByTestId("skeleton");
    expect(skeleton).toHaveClass("skeleton", "skeleton-text", "skeleton-pulse");
});

test("applies variant classes", () => {
    render(<Skeleton variant="circular" data-testid="skeleton" />);
    expect(screen.getByTestId("skeleton")).toHaveClass("skeleton-circular");
});

test("applies animation classes", () => {
    render(<Skeleton animation="wave" data-testid="skeleton" />);
    expect(screen.getByTestId("skeleton")).toHaveClass("skeleton-wave");
});

test("applies width and height styles", () => {
    render(<Skeleton width={200} height="50px" data-testid="skeleton" />);
    const skeleton = screen.getByTestId("skeleton");
    expect(skeleton).toHaveStyle({ width: "200px", height: "50px" });
});

test("is hidden from screen readers", () => {
    render(<Skeleton data-testid="skeleton" />);
    expect(screen.getByTestId("skeleton")).toHaveAttribute("aria-hidden", "true");
});

test("handles no animation", () => {
    render(<Skeleton animation="none" data-testid="skeleton" />);
    const skeleton = screen.getByTestId("skeleton");
    expect(skeleton).not.toHaveClass("skeleton-pulse");
    expect(skeleton).not.toHaveClass("skeleton-wave");
});