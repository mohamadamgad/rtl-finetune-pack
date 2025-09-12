import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Toggle } from "../Toggle";

test("renders toggle input", () => {
    render(<Toggle />);
    expect(screen.getByRole("checkbox")).toBeInTheDocument();
});

test("renders with label", () => {
    render(<Toggle label="Enable notifications" />);
    expect(screen.getByLabelText("Enable notifications")).toBeInTheDocument();
});

test("handles toggle interaction", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<Toggle onChange={onChange} />);

    const toggle = screen.getByRole("checkbox");
    await user.click(toggle);

    expect(onChange).toHaveBeenCalledTimes(1);
});

test("shows checked state", () => {
    render(<Toggle checked />);
    const toggle = screen.getByRole("checkbox");
    expect(toggle).toBeChecked();
});

test("is disabled when disabled prop is true", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<Toggle disabled onChange={onChange} />);

    const toggle = screen.getByRole("checkbox");
    expect(toggle).toBeDisabled();

    await user.click(toggle);
    expect(onChange).not.toHaveBeenCalled();
});

test("shows helper text", () => {
    render(<Toggle helperText="Toggle to enable feature" />);
    expect(screen.getByText("Toggle to enable feature")).toBeInTheDocument();
});

test("applies size classes", () => {
    const { container } = render(<Toggle size="lg" />);
    expect(container.querySelector(".toggle")).toHaveClass("toggle-lg");
});

test("applies variant classes", () => {
    const { container } = render(<Toggle variant="success" />);
    expect(container.querySelector(".toggle")).toHaveClass("toggle-success");
});

test("shows on/off labels when enabled", () => {
    render(<Toggle showLabels onLabel="YES" offLabel="NO" />);
    expect(screen.getByText("YES")).toBeInTheDocument();
    expect(screen.getByText("NO")).toBeInTheDocument();
});

test("positions label correctly", () => {
    const { container } = render(<Toggle label="Left label" labelPosition="left" />);
    expect(container.querySelector(".toggle-label-left")).toBeInTheDocument();
});

test("associates helper text with input", () => {
    render(<Toggle helperText="Helper text" />);
    const toggle = screen.getByRole("checkbox");
    const helperText = screen.getByText("Helper text");

    expect(toggle).toHaveAttribute("aria-describedby", helperText.id);
});