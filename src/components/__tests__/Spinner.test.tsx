import { render, screen } from "@testing-library/react";
import { Spinner } from "../Spinner";

test("renders with default label", () => {
    render(<Spinner />);
    expect(screen.getByRole("status", { name: /loading/i })).toBeInTheDocument();
});

test("renders with custom label", () => {
    render(<Spinner label="Saving..." />);
    expect(screen.getByRole("status", { name: /saving/i })).toBeInTheDocument();
});

test("applies size classes", () => {
    render(<Spinner size="lg" />);
    expect(screen.getByRole("status")).toHaveClass("spinner", "spinner-lg");
});

test("forwards additional props", () => {
    render(<Spinner data-testid="custom-spinner" />);
    expect(screen.getByTestId("custom-spinner")).toBeInTheDocument();
});

test("includes screen reader text", () => {
    render(<Spinner label="Processing" />);
    expect(screen.getByText("Processing")).toHaveClass("sr-only");
});