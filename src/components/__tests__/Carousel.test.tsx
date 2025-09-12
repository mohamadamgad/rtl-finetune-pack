import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Carousel } from "../Carousel";

const mockItems = [
  <div key="1">Slide 1</div>,
  <div key="2">Slide 2</div>,
  <div key="3">Slide 3</div>
];

test("renders carousel with items", () => {
  render(<Carousel items={mockItems} />);
  expect(screen.getByText("Slide 1")).toBeInTheDocument();
});

test("navigates with arrow buttons", async () => {
  const user = userEvent.setup();
  render(<Carousel items={mockItems} />);

  const nextButton = screen.getByLabelText("Next slide");
  await user.click(nextButton);

  expect(screen.getByText("Slide 2")).toBeInTheDocument();
});