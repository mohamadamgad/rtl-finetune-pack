import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Chip } from "../Chip";

test("renders with label", () => {
    render(<Chip label="Test Chip" />);
    expect(screen.getByText("Test Chip")).toBeInTheDocument();
});

test("applies variant and size classes", () => {
    render(<Chip label="Chip" variant="outlined" size="lg" />);
    const chip = screen.getByText("Chip").parentElement;
    expect(chip).toHaveClass("chip", "chip-outlined", "chip-lg");
});

test("shows delete button when deletable", () => {
    const onDelete = vi.fn();
    render(<Chip label="Deletable" deletable onDelete={onDelete} />);
    expect(screen.getByLabelText("Remove Deletable")).toBeInTheDocument();
});

test("calls onDelete when delete button clicked", async () => {
    const user = userEvent.setup();
    const onDelete = vi.fn();
    render(<Chip label="Delete Me" deletable onDelete={onDelete} />);

    await user.click(screen.getByLabelText("Remove Delete Me"));
    expect(onDelete).toHaveBeenCalledTimes(1);
});

test("handles click when clickable", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(<Chip label="Clickable" clickable onClick={onClick} />);

    const chip = screen.getByRole("button", { name: /clickable/i });
    await user.click(chip);
    expect(onClick).toHaveBeenCalledTimes(1);
});

test("handles keyboard events", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    const onDelete = vi.fn();

    render(
        <Chip
            label="Keyboard"
            clickable
            deletable
            onClick={onClick}
            onDelete={onDelete}
        />
    );

    const chip = screen.getByRole("button", { name: /keyboard/i });
    chip.focus();

    await user.keyboard("{Enter}");
    expect(onClick).toHaveBeenCalledTimes(1);

    await user.keyboard("{Delete}");
    expect(onDelete).toHaveBeenCalledTimes(1);
});

test("is disabled when disabled prop is true", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    const onDelete = vi.fn();

    render(
        <Chip
            label="Disabled"
            disabled
            clickable
            deletable
            onClick={onClick}
            onDelete={onDelete}
        />
    );

    const chip = screen.getByText("Disabled").parentElement;
    const deleteBtn = screen.getByLabelText("Remove Disabled");

    expect(chip).toHaveClass("chip-disabled");
    expect(deleteBtn).toBeDisabled();
});

test("renders with icon", () => {
    render(<Chip label="With Icon" icon={<span>🎉</span>} />);
    expect(screen.getByText("🎉")).toBeInTheDocument();
});