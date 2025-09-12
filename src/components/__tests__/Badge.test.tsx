import { render, screen } from "@testing-library/react";
import { Badge } from "../Badge";

test("renders with children", () => {
    render(<Badge>New</Badge>);
    expect(screen.getByText("New")).toBeInTheDocument();
});

test("applies default variant and size classes", () => {
    render(<Badge>Default</Badge>);
    const badge = screen.getByText("Default");
    expect(badge).toHaveClass("badge", "badge-default", "badge-md");
});

test("applies custom variant class", () => {
    render(<Badge variant="success">Success</Badge>);
    expect(screen.getByText("Success")).toHaveClass("badge", "badge-success");
});

test("applies custom size class", () => {
    render(<Badge size="lg">Large</Badge>);
    expect(screen.getByText("Large")).toHaveClass("badge-lg");
});

test("forwards additional props", () => {
    render(<Badge data-testid="custom-badge">Test</Badge>);
    expect(screen.getByTestId("custom-badge")).toBeInTheDocument();
});