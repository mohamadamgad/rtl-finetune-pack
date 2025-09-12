import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Dropdown } from "../Dropdown";

const mockOptions = [
  { value: "option1", label: "Option 1" },
  { value: "option2", label: "Option 2" }
];

test("renders with options", () => {
  render(<Dropdown options={mockOptions} />);
  expect(screen.getByRole("combobox")).toBeInTheDocument();
  expect(screen.getByRole("option", { name: "Option 1" })).toBeInTheDocument();
});

test("calls onChange when selection changes", async () => {
  const user = userEvent.setup();
  const onChange = vi.fn();
  render(<Dropdown options={mockOptions} onChange={onChange} />);

  await user.selectOptions(screen.getByRole("combobox"), "option1");
  expect(onChange).toHaveBeenCalledWith("option1");
});