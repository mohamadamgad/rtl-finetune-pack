import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { DebouncedSearchInput } from "../DebouncedSearchInput";

beforeEach(() => {
  vi.useFakeTimers();
});
afterEach(() => {
  vi.useRealTimers();
});

test("calls onSearch after delay (debounced)", async () => {
  const user = userEvent.setup();
  const onSearch = vi.fn();
  render(<DebouncedSearchInput delay={500} onSearch={onSearch} />);

  const box = screen.getByRole("searchbox", { name: /search/i });
  await user.type(box, "react");
  vi.advanceTimersByTime(499);
  expect(onSearch).not.toHaveBeenCalled();

  vi.advanceTimersByTime(1);
  await waitFor(() => expect(onSearch).toHaveBeenCalledTimes(1));
  expect(onSearch).toHaveBeenLastCalledWith("react");
});

test("restarts timer on further typing", async () => {
  const user = userEvent.setup();
  const onSearch = vi.fn();
  render(<DebouncedSearchInput delay={300} onSearch={onSearch} />);

  const box = screen.getByRole("searchbox", { name: /search/i });
  await user.type(box, "re");
  vi.advanceTimersByTime(250);
  await user.type(box, "act");
  vi.advanceTimersByTime(299);
  expect(onSearch).not.toHaveBeenCalled();

  vi.advanceTimersByTime(1);
  await waitFor(() => expect(onSearch).toHaveBeenCalledTimes(1));
  expect(onSearch).toHaveBeenCalledWith("react");
});
