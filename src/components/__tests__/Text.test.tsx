import { render, screen } from "@testing-library/react";
import { Text } from "../Text";

test("renders with children", () => {
  render(<Text>Hello World</Text>);
  expect(screen.getByText("Hello World")).toBeInTheDocument();
});

test("applies variant classes", () => {
  render(<Text variant="heading">Heading</Text>);
  expect(screen.getByText("Heading")).toHaveClass("text-heading");
});

test("applies size classes", () => {
  render(<Text size="large">Large text</Text>);
  expect(screen.getByText("Large text")).toHaveClass("text-large");
});

test("renders as different element", () => {
  render(<Text as="h1">Heading</Text>);
  expect(screen.getByRole("heading")).toBeInTheDocument();
});

test("applies truncate class", () => {
  render(<Text truncate>Long text</Text>);
  expect(screen.getByText("Long text")).toHaveClass("text-truncate");
});