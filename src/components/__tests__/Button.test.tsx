import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Button } from "../Button";

test("renders with children and handles click", async () => {
  const user = userEvent.setup();
  const onClick = vi.fn();
  render(<Button onClick={onClick}>Save</Button>);

  await user.click(screen.getByRole("button", { name: /save/i }));
  expect(onClick).toHaveBeenCalledTimes(1);
});

test("shows loading state disables button", async () => {
  const user = userEvent.setup();
  const onClick = vi.fn();
  render(<Button isLoading onClick={onClick}>Save</Button>);

  const btn = screen.getByRole("button", { name: /loading…/i });
  expect(btn).toBeDisabled();
  expect(btn).toHaveAttribute("aria-busy", "true");

  await user.click(btn);
  expect(onClick).not.toHaveBeenCalled();
});

test("variant applies class", () => {
  render(<Button variant="secondary">Go</Button>);
  expect(screen.getByRole("button", { name: /go/i })).toHaveClass("btn", "btn-secondary");
});
