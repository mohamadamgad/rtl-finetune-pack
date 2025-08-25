import { render, screen } from "@testing-library/react";
import { Toast } from "../Toast";

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

test("auto-dismisses after duration", () => {
  render(<Toast message="Saved" duration={200} />);
  expect(screen.getByRole("status", { name: /saved/i })).toBeInTheDocument();
  vi.advanceTimersByTime(500);
  expect(screen.queryByRole("status")).not.toBeInTheDocument();
});

test("pauses while hovered", () => {
  render(<Toast message="Saved" duration={200} />);
  const toast = screen.getByRole("status");
  toast.dispatchEvent(new MouseEvent("mouseenter", { bubbles: true }));
  vi.advanceTimersByTime(1000);
  expect(screen.getByRole("status")).toBeInTheDocument();
  toast.dispatchEvent(new MouseEvent("mouseleave", { bubbles: true }));
  vi.advanceTimersByTime(300);
  expect(screen.queryByRole("status")).not.toBeInTheDocument();
});
