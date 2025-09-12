import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Select } from "../Select";

const mockOptions = [
    { value: "option1", label: "Option 1" },
    { value: "option2", label: "Option 2" },
    { value: "option3", label: "Option 3", disabled: true },
];

test("renders select with options", () => {
    render(<Select options={mockOptions} />);
    const select = screen.getByRole("combobox");
    expect(select).toBeInTheDocument();
    expect(screen.getByText("Option 1")).toBeInTheDocument();
    expect(screen.getByText("Option 2")).toBeInTheDocument();
    expect(screen.getByText("Option 3")).toBeInTheDocument();
});

test("renders with label", () => {
    render(<Select options={mockOptions} label="Choose option" />);
    expect(screen.getByLabelText("Choose option")).toBeInTheDocument();
});

test("handles selection change", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<Select options={mockOptions} onChange={onChange} />);

    const select = screen.getByRole("combobox");
    await user.selectOptions(select, "option2");

    expect(onChange).toHaveBeenCalled();
    expect(select).toHaveValue("option2");
});

test("shows placeholder when provided", () => {
    render(<Select options={mockOptions} placeholder="Select an option..." />);
    expect(screen.getByText("Select an option...")).toBeInTheDocument();
});

test("shows error state", () => {
    render(<Select options={mockOptions} error="Selection is required" />);
    const select = screen.getByRole("combobox");

    expect(select).toHaveClass("select-error");
    expect(select).toHaveAttribute("aria-invalid", "true");
    expect(screen.getByRole("alert")).toHaveTextContent("Selection is required");
});

test("shows helper text", () => {
    render(<Select options={mockOptions} helperText="Choose your preferred option" />);
    expect(screen.getByText("Choose your preferred option")).toBeInTheDocument();
});

test("applies variant and size classes", () => {
    render(<Select options={mockOptions} variant="outlined" size="lg" />);
    const select = screen.getByRole("combobox");
    expect(select).toHaveClass("select", "select-outlined", "select-lg");
});

test("shows clear button when clearable and has value", () => {
    render(<Select options={mockOptions} value="option1" clearable />);
    expect(screen.getByLabelText("Clear selection")).toBeInTheDocument();
});

test("calls onClear when clear button clicked", async () => {
    const user = userEvent.setup();
    const onClear = vi.fn();
    render(
        <Select
            options={mockOptions}
            value="option1"
            clearable
            onClear={onClear}
        />
    );

    await user.click(screen.getByLabelText("Clear selection"));
    expect(onClear).toHaveBeenCalledTimes(1);
});

test("hides clear button when no value", () => {
    render(<Select options={mockOptions} clearable />);
    expect(screen.queryByLabelText("Clear selection")).not.toBeInTheDocument();
});

test("disables options when specified", () => {
    render(<Select options={mockOptions} />);
    const disabledOption = screen.getByRole("option", { name: "Option 3" });
    expect(disabledOption).toBeDisabled();
});

test("associates helper text with select", () => {
    render(<Select options={mockOptions} helperText="Helper text" />);
    const select = screen.getByRole("combobox");
    const helperText = screen.getByText("Helper text");

    expect(select).toHaveAttribute("aria-describedby", helperText.id);
});