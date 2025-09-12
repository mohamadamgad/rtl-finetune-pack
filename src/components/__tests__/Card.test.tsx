import { render, screen } from "@testing-library/react";
import { Card } from "../Card";

test("renders with children", () => {
    render(<Card>Card content</Card>);
    expect(screen.getByText("Card content")).toBeInTheDocument();
});

test("applies default classes", () => {
    render(<Card>Default card</Card>);
    const card = screen.getByText("Default card");
    expect(card).toHaveClass("card", "card-default", "card-padding-md");
});

test("applies variant classes", () => {
    render(<Card variant="outlined">Outlined card</Card>);
    expect(screen.getByText("Outlined card")).toHaveClass("card", "card-outlined");
});

test("applies padding classes", () => {
    render(<Card padding="lg">Large padding</Card>);
    expect(screen.getByText("Large padding")).toHaveClass("card-padding-lg");
});

test("handles no padding", () => {
    render(<Card padding="none">No padding</Card>);
    const card = screen.getByText("No padding");
    expect(card).not.toHaveClass("card-padding-sm");
    expect(card).not.toHaveClass("card-padding-md");
    expect(card).not.toHaveClass("card-padding-lg");
});