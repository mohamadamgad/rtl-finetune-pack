import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Popover } from "../Popover";

test("shows popover on hover when trigger is hover", async () => {
  const user = userEvent.setup();
  render(
    <Popover content="Popover content" trigger="hover">
      <button>Hover me</button>
    </Popover>
  );

  const button = screen.getByRole("button");
  await user.hover(button);
  
  await new Promise(resolve => setTimeout(resolve, 50));
  expect(screen.getByRole("tooltip")).toBeInTheDocument();
  expect(screen.getByText("Popover content")).toBeInTheDocument();
});

test("hides popover on mouse leave when trigger is hover", async () => {
  const user = userEvent.setup();
  render(
    <Popover content="Popover content" trigger="hover">
      <button>Hover me</button>
    </Popover>
  );

  const button = screen.getByRole("button");
  await user.hover(button);
  await user.unhover(button);
  
  await new Promise(resolve => setTimeout(resolve, 150));
  expect(screen.queryByRole("tooltip")).not.toBeInTheDocument();
});

test("shows popover on click when trigger is click", async () => {
  const user = userEvent.setup();
  render(
    <Popover content="Popover content" trigger="click">
      <button>Click me</button>
    </Popover>
  );

  const button = screen.getByRole("button");
  await user.click(button);
  
  expect(screen.getByRole("tooltip")).toBeInTheDocument();
  expect(button).toHaveAttribute("aria-expanded", "true");
});

test("toggles popover on repeated clicks", async () => {
  const user = userEvent.setup();
  render(
    <Popover content="Popover content" trigger="click">
      <button>Click me</button>
    </Popover>
  );

  const button = screen.getByRole("button");
  
  await user.click(button);
  expect(screen.getByRole("tooltip")).toBeInTheDocument();
  
  await user.click(button);
  expect(screen.queryByRole("tooltip")).not.toBeInTheDocument();
});

test("shows popover on focus when trigger is focus", async () => {
  const user = userEvent.setup();
  render(
    <Popover content="Popover content" trigger="focus">
      <button>Focus me</button>
    </Popover>
  );

  await user.tab();
  expect(screen.getByRole("tooltip")).toBeInTheDocument();
});

test("shows title when provided", async () => {
  const user = userEvent.setup();
  render(
    <Popover content="Content" title="Popover Title" trigger="click">
      <button>Click me</button>
    </Popover>
  );

  await user.click(screen.getByRole("button"));
  expect(screen.getByText("Popover Title")).toBeInTheDocument();
});

test("works in controlled mode", () => {
  const onOpenChange = vi.fn();
  render(
    <Popover content="Content" open={true} onOpenChange={onOpenChange}>
      <button>Button</button>
    </Popover>
  );

  expect(screen.getByRole("tooltip")).toBeInTheDocument();
});

test("calls onOpenChange in controlled mode", async () => {
  const user = userEvent.setup();
  const onOpenChange = vi.fn();
  render(
    <Popover 
      content="Content" 
      trigger="click" 
      open={false} 
      onOpenChange={onOpenChange}
    >
      <button>Button</button>
    </Popover>
  );

  await user.click(screen.getByRole("button"));
  expect(onOpenChange).toHaveBeenCalledWith(true);
});

test("closes on escape key", async () => {
  const user = userEvent.setup();
  render(
    <Popover content="Content" trigger="click">
      <button>Click me</button>
    </Popover>
  );

  const button = screen.getByRole("button");
  await user.click(button);
  expect(screen.getByRole("tooltip")).toBeInTheDocument();

  await user.keyboard("{Escape}");
  expect(screen.queryByRole("tooltip")).not.toBeInTheDocument();
});

test("does not show when disabled", async () => {
  const user = userEvent.setup();
  render(
    <Popover content="Content" trigger="click" disabled>
      <button>Click me</button>
    </Popover>
  );

  await user.click(screen.getByRole("button"));
  expect(screen.queryByRole("tooltip")).not.toBeInTheDocument();
});

test("applies placement classes", async () => {
  const user = userEvent.setup();
  render(
    <Popover content="Content" trigger="click" placement="bottom">
      <button>Click me</button>
    </Popover>
  );

  await user.click(screen.getByRole("button"));
  const popover = screen.getByRole("tooltip");
  expect(popover).toHaveClass("popover-bottom");
});