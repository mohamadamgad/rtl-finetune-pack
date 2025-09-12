import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Accordion } from "../Accordion";

const mockItems = [
  { title: "Item 1", children: <div>Content 1</div> },
  { title: "Item 2", children: <div>Content 2</div> }
];

test("renders accordion items", () => {
  render(<Accordion items={mockItems} />);
  expect(screen.getByText("Item 1")).toBeInTheDocument();
  expect(screen.getByText("Item 2")).toBeInTheDocument();
});

test("toggles accordion item", async () => {
  const user = userEvent.setup();
  render(<Accordion items={mockItems} />);

  const button = screen.getByRole("button", { name: /item 1/i });
  await user.click(button);

  expect(screen.getByText("Content 1")).toBeInTheDocument();
  expect(button).toHaveAttribute("aria-expanded", "true");
});