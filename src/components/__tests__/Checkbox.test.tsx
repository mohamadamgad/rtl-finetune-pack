import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Checkbox } from "../Checkbox";

test("renders with label", () => {
  render(<Checkbox label="Accept terms" />);
  expect(screen.getByLabelText("Accept terms")).toBeInTheDocument();
});

test("handles check and uncheck", async () => {
  const user = userEvent.setup();
  const onChange = vi.fn();
  render(<Checkbox label="Test checkbox" onChange={onChange} />);

  const checkbox = screen.getByRole("checkbox");
  await user.click(checkbox);

  expect(onChange).toHaveBeenCalledTimes(1);
  expect(checkbox).toBeChecked();
});