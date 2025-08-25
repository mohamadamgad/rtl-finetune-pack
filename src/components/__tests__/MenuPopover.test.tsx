import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MenuPopover } from "../MenuPopover";

test("opens, selects item, and closes", async () => {
  const user = userEvent.setup();
  const save = vi.fn();
  render(<MenuPopover items={[{ id: "save", label: "Save", onSelect: save }]} />);

  await user.click(screen.getByRole("button", { name: /actions/i }));
  await user.click(screen.getByRole("menuitem", { name: /save/i }));
  expect(save).toHaveBeenCalled();
  expect(screen.queryByRole("menu")).not.toBeInTheDocument();
});

test("closes on escape and outside click", async () => {
  const user = userEvent.setup();
  render(
    <div>
      <MenuPopover items={[{ id: "x", label: "X", onSelect: () => {} }]} />
      <button>Outside</button>
    </div>
  );

  await user.click(screen.getByRole("button", { name: /actions/i }));
  expect(screen.getByRole("menu")).toBeInTheDocument();

  await user.keyboard("{Escape}");
  expect(screen.queryByRole("menu")).not.toBeInTheDocument();

  await user.click(screen.getByRole("button", { name: /actions/i }));
  await user.click(screen.getByRole("button", { name: /outside/i }));
  expect(screen.queryByRole("menu")).not.toBeInTheDocument();
});
