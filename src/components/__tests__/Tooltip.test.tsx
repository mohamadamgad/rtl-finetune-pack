import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Tooltip } from "../Tooltip";

test("shows tooltip on hover", async () => {
    const user = userEvent.setup();
    render(
        <Tooltip content="Tooltip text">
            <button>Hover me</button>
        </Tooltip>
    );

    const button = screen.getByRole("button", { name: /hover me/i });
    await user.hover(button);

    // Wait for delay
    await new Promise(resolve => setTimeout(resolve, 600));

    expect(screen.getByRole("tooltip")).toHaveTextContent("Tooltip text");
});

test("hides tooltip on mouse leave", async () => {
    const user = userEvent.setup();
    render(
        <Tooltip content="Tooltip text" delay={0}>
            <button>Hover me</button>
        </Tooltip>
    );

    const button = screen.getByRole("button");
    await user.hover(button);
    await user.unhover(button);

    expect(screen.queryByRole("tooltip")).not.toBeInTheDocument();
});

test("shows tooltip on focus", async () => {
    const user = userEvent.setup();
    render(
        <Tooltip content="Tooltip text" delay={0}>
            <button>Focus me</button>
        </Tooltip>
    );

    await user.tab();
    expect(screen.getByRole("tooltip")).toBeInTheDocument();
});

test("applies placement class", async () => {
    const user = userEvent.setup();
    render(
        <Tooltip content="Bottom tooltip" placement="bottom" delay={0}>
            <button>Button</button>
        </Tooltip>
    );

    await user.hover(screen.getByRole("button"));
    expect(screen.getByRole("tooltip")).toHaveClass("tooltip-bottom");
});

test("adds aria-describedby when visible", async () => {
    const user = userEvent.setup();
    render(
        <Tooltip content="Description" delay={0}>
            <button>Button</button>
        </Tooltip>
    );

    const button = screen.getByRole("button");
    await user.hover(button);
    expect(button).toHaveAttribute("aria-describedby");
});