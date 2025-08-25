import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Combobox } from "../Combobox";

test("filters and selects with keyboard", async () => {
  const user = userEvent.setup();
  const onSelect = vi.fn();
  render(<Combobox options={["React", "Redux", "TypeScript"]} onSelect={onSelect} />);

  const cb = screen.getByRole("combobox", { name: /choose/i });
  await user.type(cb, "re");
  const list = screen.getByRole("listbox");
  expect(list).toBeInTheDocument();

  await user.keyboard("{ArrowDown}{Enter}");
  expect(onSelect).toHaveBeenCalledWith("React");
  expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
});

test("shows no matches", async () => {
  const user = userEvent.setup();
  render(<Combobox options={["apple"]} onSelect={() => {}} />);
  const cb = screen.getByRole("combobox", { name: /choose/i });
  await user.type(cb, "zz");
  expect(screen.getByRole("option", { name: /no matches/i })).toBeInTheDocument();
});
