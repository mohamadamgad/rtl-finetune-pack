import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Alert } from "../Alert";

test("renders with message", () => {
    render(<Alert>This is an alert message</Alert>);
    expect(screen.getByRole("alert")).toHaveTextContent("This is an alert message");
});

test("renders with title and message", () => {
    render(<Alert title="Success">Operation completed successfully</Alert>);
    expect(screen.getByText("Success")).toBeInTheDocument();
    expect(screen.getByText("Operation completed successfully")).toBeInTheDocument();
});

test("applies variant classes", () => {
    render(<Alert variant="error">Error message</Alert>);
    expect(screen.getByRole("alert")).toHaveClass("alert", "alert-error");
});

test("shows close button when closable", () => {
    const onClose = vi.fn();
    render(<Alert closable onClose={onClose}>Closable alert</Alert>);
    expect(screen.getByLabelText("Close alert")).toBeInTheDocument();
});

test("calls onClose when close button clicked", async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    render(<Alert closable onClose={onClose}>Closable alert</Alert>);

    await user.click(screen.getByLabelText("Close alert"));
    expect(onClose).toHaveBeenCalledTimes(1);
});

test("renders with icon", () => {
    render(<Alert icon={<span>!</span>}>Alert with icon</Alert>);
    expect(screen.getByText("!")).toBeInTheDocument();
});