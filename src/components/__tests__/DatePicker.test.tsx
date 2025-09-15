import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { DatePicker } from "../DatePicker";

test("renders date picker input", () => {
  render(<DatePicker />);
  expect(screen.getByLabelText("Date input")).toBeInTheDocument();
  expect(screen.getByLabelText("Open calendar")).toBeInTheDocument();
});

test("shows placeholder when no value", () => {
  render(<DatePicker placeholder="Choose a date" />);
  expect(screen.getByPlaceholderText("Choose a date")).toBeInTheDocument();
});

test("opens calendar on input focus", async () => {
  const user = userEvent.setup();
  render(<DatePicker />);
  
  await user.click(screen.getByLabelText("Date input"));
  expect(screen.getByRole("dialog", { name: /date picker/i })).toBeInTheDocument();
});

test("opens calendar on calendar icon click", async () => {
  const user = userEvent.setup();
  render(<DatePicker />);
  
  await user.click(screen.getByLabelText("Open calendar"));
  expect(screen.getByRole("dialog")).toBeInTheDocument();
});

test("displays current month and year", async () => {
  const user = userEvent.setup();
  const testDate = new Date(2024, 5, 15); // June 2024
  render(<DatePicker defaultValue={testDate} />);
  
  await user.click(screen.getByLabelText("Open calendar"));
  expect(screen.getByText("June 2024")).toBeInTheDocument();
});

test("navigates between months", async () => {
  const user = userEvent.setup();
  render(<DatePicker defaultValue={new Date(2024, 5, 15)} />);
  
  await user.click(screen.getByLabelText("Open calendar"));
  
  await user.click(screen.getByLabelText("Next month"));
  expect(screen.getByText("July 2024")).toBeInTheDocument();
  
  await user.click(screen.getByLabelText("Previous month"));
  expect(screen.getByText("June 2024")).toBeInTheDocument();
});

test("navigates between years", async () => {
  const user = userEvent.setup();
  render(<DatePicker defaultValue={new Date(2024, 5, 15)} />);
  
  await user.click(screen.getByLabelText("Open calendar"));
  
  await user.click(screen.getByLabelText("Next year"));
  expect(screen.getByText("June 2025")).toBeInTheDocument();
  
  await user.click(screen.getByLabelText("Previous year"));
  expect(screen.getByText("June 2024")).toBeInTheDocument();
});

test("selects date on day click", async () => {
  const user = userEvent.setup();
  const onChange = vi.fn();
  render(<DatePicker onChange={onChange} />);
  
  await user.click(screen.getByLabelText("Open calendar"));
  
  const dayButton = screen.getByLabelText(/06\/15\/\d{4}/);
  await user.click(dayButton);
  
  expect(onChange).toHaveBeenCalledWith(expect.any(Date));
});

test("shows selected date", async () => {
  const user = userEvent.setup();
  const selectedDate = new Date(2024, 5, 15);
  render(<DatePicker value={selectedDate} />);
  
  expect(screen.getByDisplayValue("06/15/2024")).toBeInTheDocument();
  
  await user.click(screen.getByLabelText("Open calendar"));
  const selectedDay = screen.getByLabelText("06/15/2024");
  expect(selectedDay).toHaveAttribute("aria-selected", "true");
});

test("handles today button", async () => {
  const user = userEvent.setup();
  const onChange = vi.fn();
  render(<DatePicker onChange={onChange} showToday />);
  
  await user.click(screen.getByLabelText("Open calendar"));
  await user.click(screen.getByText("Today"));
  
  expect(onChange).toHaveBeenCalledWith(expect.any(Date));
});

test("handles clear button", async () => {
  const user = userEvent.setup();
  const onChange = vi.fn();
  render(<DatePicker value={new Date(2024, 5, 15)} onChange={onChange} clearable />);
  
  await user.click(screen.getByLabelText("Clear date"));
  expect(onChange).toHaveBeenCalledWith(null);
});

test("parses manual date input", async () => {
  const user = userEvent.setup();
  const onChange = vi.fn();
  render(<DatePicker onChange={onChange} />);
  
  const input = screen.getByLabelText("Date input");
  await user.clear(input);
  await user.type(input, "06/15/2024");
  await user.keyboard("{Enter}");
  
  expect(onChange).toHaveBeenCalledWith(expect.any(Date));
});

test("respects min and max dates", async () => {
  const user = userEvent.setup();
  const minDate = new Date(2024, 5, 10);
  const maxDate = new Date(2024, 5, 20);
  
  render(
    <DatePicker 
      defaultValue={new Date(2024, 5, 15)}
      minDate={minDate}
      maxDate={maxDate}
    />
  );
  
  await user.click(screen.getByLabelText("Open calendar"));
  
  const disabledDay = screen.getByLabelText("06/05/2024");
  expect(disabledDay).toBeDisabled();
});

test("handles custom disabled dates", async () => {
  const user = userEvent.setup();
  const disabledDates = (date: Date) => date.getDay() === 0; // Disable Sundays
  
  render(
    <DatePicker 
      defaultValue={new Date(2024, 5, 15)}
      disabledDates={disabledDates}
    />
  );
  
  await user.click(screen.getByLabelText("Open calendar"));
  
  // Find a Sunday and check if it's disabled
  const sunday = screen.getByLabelText("06/02/2024");
  expect(sunday).toBeDisabled();
});

test("closes on escape key", async () => {
  const user = userEvent.setup();
  render(<DatePicker />);
  
  const input = screen.getByLabelText("Date input");
  await user.click(input);
  expect(screen.getByRole("dialog")).toBeInTheDocument();
  
  await user.keyboard("{Escape}");
  expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
});

test("is disabled when disabled prop is true", async () => {
  const user = userEvent.setup();
  const onChange = vi.fn();
  render(<DatePicker disabled onChange={onChange} />);
  
  const input = screen.getByLabelText("Date input");
  const calendarButton = screen.getByLabelText("Open calendar");
  
  expect(input).toBeDisabled();
  expect(calendarButton).toBeDisabled();
  
  await user.click(input);
  expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
});

test("is read-only when readOnly prop is true", async () => {
  const user = userEvent.setup();
  render(<DatePicker readOnly />);
  
  const input = screen.getByLabelText("Date input");
  expect(input).toHaveAttribute("readonly");
  
  await user.click(input);
  expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
});

test("applies size classes", () => {
  const { container } = render(<DatePicker size="lg" />);
  expect(container.firstChild).toHaveClass("date-picker-lg");
});

test("formats date according to format prop", () => {
  const date = new Date(2024, 5, 15);
  render(<DatePicker value={date} format="DD/MM/YYYY" />);
  expect(screen.getByDisplayValue("15/06/2024")).toBeInTheDocument();
});

test("works in controlled mode", () => {
  const onChange = vi.fn();
  const date = new Date(2024, 5, 15);
  render(<DatePicker value={date} onChange={onChange} />);
  
  expect(screen.getByDisplayValue("06/15/2024")).toBeInTheDocument();
});