import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Drawer } from "../Drawer";

test("renders drawer when open", () => {
    const onClose = vi.fn();
    render(
        <Drawer open onClose={onClose}>
            <div>Drawer content</div>
        </Drawer>
    );

    expect(screen.getByRole("dialog")).toBeInTheDocument();
    expect(screen.getByText("Drawer content")).toBeInTheDocument();
});

test("does not render drawer when closed", () => {
    const onClose = vi.fn();
    render(
        <Drawer open={false} onClose={onClose}>
            <div>Drawer content</div>
        </Drawer>
    );

    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
});

test("shows title when provided", () => {
    const onClose = vi.fn();
    render(
        <Drawer open onClose={onClose} title="Drawer Title">
            <div>Content</div>
        </Drawer>
    );

    expect(screen.getByText("Drawer Title")).toBeInTheDocument();
});

test("shows close button when closable", () => {
    const onClose = vi.fn();
    render(
        <Drawer open onClose={onClose} closable>
            <div>Content</div>
        </Drawer>
    );

    expect(screen.getByLabelText("Close drawer")).toBeInTheDocument();
});

test("calls onClose when close button clicked", async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    render(
        <Drawer open onClose={onClose} closable>
            <div>Content</div>
        </Drawer>
    );

    await user.click(screen.getByLabelText("Close drawer"));
    expect(onClose).toHaveBeenCalledTimes(1);
});

test("calls onClose when ESC key pressed", async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    render(
        <Drawer open onClose={onClose} closable>
            <div>Content</div>
        </Drawer>
    );

    await user.keyboard("{Escape}");
    expect(onClose).toHaveBeenCalledTimes(1);
});

test("calls onClose when mask clicked and maskClosable is true", async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    render(
        <Drawer open onClose={onClose} maskClosable>
            <div>Content</div>
        </Drawer>
    );

    const mask = document.querySelector(".drawer-mask");
    if (mask) {
        await user.click(mask);
        expect(onClose).toHaveBeenCalledTimes(1);
    }
});

test("does not call onClose when mask clicked and maskClosable is false", async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    render(
        <Drawer open onClose={onClose} maskClosable={false}>
            <div>Content</div>
        </Drawer>
    );

    const mask = document.querySelector(".drawer-mask");
    if (mask) {
        await user.click(mask);
        expect(onClose).not.toHaveBeenCalled();
    }
});

test("does not show mask when showMask is false", () => {
    const onClose = vi.fn();
    render(
        <Drawer open onClose={onClose} showMask={false}>
            <div>Content</div>
        </Drawer>
    );

    expect(document.querySelector(".drawer-mask")).not.toBeInTheDocument();
});

test("applies placement classes", () => {
    const onClose = vi.fn();
    render(
        <Drawer open onClose={onClose} placement="left">
            <div>Content</div>
        </Drawer>
    );

    expect(document.querySelector(".drawer")).toHaveClass("drawer-left");
});

test("applies size classes", () => {
    const onClose = vi.fn();
    render(
        <Drawer open onClose={onClose} size="lg">
            <div>Content</div>
        </Drawer>
    );

    expect(document.querySelector(".drawer")).toHaveClass("drawer-lg");
});

test("renders footer when provided", () => {
    const onClose = vi.fn();
    const footer = <button>Action</button>;

    render(
        <Drawer open onClose={onClose} footer={footer}>
            <div>Content</div>
        </Drawer>
    );

    expect(screen.getByText("Action")).toBeInTheDocument();
    expect(document.querySelector(".drawer-footer")).toBeInTheDocument();
});

test("has proper accessibility attributes", () => {
    const onClose = vi.fn();
    render(
        <Drawer open onClose={onClose} title="Test Drawer">
            <div>Content</div>
        </Drawer>
    );

    const dialog = screen.getByRole("dialog");
    expect(dialog).toHaveAttribute("aria-modal", "true");
    expect(dialog).toHaveAttribute("aria-labelledby");
});