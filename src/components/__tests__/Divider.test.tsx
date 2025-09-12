import { render, screen } from "@testing-library/react";
import { Divider } from "../Divider";

test("renders divider", () => {
  const { container } = render(<Divider />);
  expect(container.querySelector('hr')).toBeInTheDocument();
});

test("renders with label", () => {
  render(<Divider label="OR" />);
  expect(screen.getByText("OR")).toBeInTheDocument();
});