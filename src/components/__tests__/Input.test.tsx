import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Input } from "../Input";

test("renders with label", () => {
    render(<Input label="Email" />);
    expect(screen.getByLabelText("Email")).toBeInTheDocument();
});

test("handles user input", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<Input label="Name" onChange={onChange} />);

    const input = screen.getByLabelText("Name");
    await user.type(input, "John");

    expect(onChange).toHaveBeenCalledTimes(4);
    expect(input).toHaveValue("John");
});

test("shows error state", () => {
    render(<Input label="Email" error="Invalid email" />);
    const input = screen.getByLabelText("Email");

    expect(input).toHaveClass("input-error");
    expect(input).toHaveAttribute("aria-invalid", "true");
    expect(screen.getByRole("alert")).toHaveTextContent("Invalid email");
});

test("shows helper text", () => {
    render(<Input label="Password" helperText="Must be at least 8 characters" />);
    expect(screen.getByText("Must be at least 8 characters")).toBeInTheDocument();
});

test("applies variant classes", () => {
    render(<Input variant="outlined" />);
    expect(screen.getByRole("textbox")).toHaveClass("input", "input-outlined");
});