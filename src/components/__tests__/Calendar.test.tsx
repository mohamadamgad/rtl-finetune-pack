import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Calendar } from "../Calendar";

test("renders calendar in month view", () => {
  render(<Calendar defaultValue={new Date(2024, 5, 15)} />);
  
  expect(screen.getByText("June 2024")).toBeInTheDocument();
  expect(screen.getByRole("grid")).toBeInTheDocument();
});

test("shows weekday headers", () => {
  render(<Calendar />);
  
  expect(screen.getByText("Su")).toBeInTheDocument();
  expect(screen.getByText("Mo")).toBeInTheDocument();
  expect(screen.getByText("Tu")).toBeInTheDocument();
  expect(screen.getByText("We")).toBeInTheDocument();
  expect(screen.getByText("Th")).toBeInTheDocument();
  expect(screen.getByText("Fr")).toBeInTheDocument();
  expect(screen.getByText("Sa")).toBeInTheDocument();
});

test("navigates between months", async () => {
  const user = userEvent.setup();
  render(<Calendar defaultValue={new Date(2024, 5, 15)} />);
  
  await user.click(screen.getByLabelText("Next"));
  expect(screen.getByText("July 2024")).toBeInTheDocument();
  
  await user.click(screen.getByLabelText("Previous"));
  expect(screen.getByText("June 2024")).toBeInTheDocument();
});

test("handles date selection", async () => {
  const user = userEvent.setup();
  const onChange = vi.fn();
  render(<Calendar defaultValue={new Date(2024, 5, 15)} onChange={onChange} />);
  
  const date20 = screen.getByText("20");
  await user.click(date20);
  
  expect(onChange).toHaveBeenCalledWith(expect.any(Date));
  const calledDate = onChange.mock.calls[0][0];
  expect(calledDate.getDate()).toBe(20);
  expect(calledDate.getMonth()).toBe(5);
  expect(calledDate.getFullYear()).toBe(2024);
});

test("shows selected date", () => {
  render(<Calendar value={new Date(2024, 5, 15)} />);
  
  const selectedDate = screen.getByText("15").closest(".calendar-date");
  expect(selectedDate).toHaveClass("calendar-date-selected");
  expect(selectedDate).toHaveAttribute("aria-selected", "true");
});

test("highlights today's date", () => {
  const today = new Date();
  render(<Calendar defaultValue={today} />);
  
  const todayElement = screen.getByText(today.getDate().toString()).closest(".calendar-date");
  expect(todayElement).toHaveClass("calendar-date-today");
});

test("shows events on calendar", () => {
  const events = [
    {
      id: "1",
      title: "Meeting",
      start: new Date(2024, 5, 15),
      end: new Date(2024, 5, 15),
      color: "#ff0000"
    }
  ];
  
  render(<Calendar defaultValue={new Date(2024, 5, 15)} events={events} />);
  
  expect(screen.getByText("Meeting")).toBeInTheDocument();
});

test("handles event clicks", async () => {
  const user = userEvent.setup();
  const onEventClick = vi.fn();
  const events = [
    {
      id: "1",
      title: "Meeting",
      start: new Date(2024, 5, 15),
      end: new Date(2024, 5, 15)
    }
  ];
  
  render(
    <Calendar 
      defaultValue={new Date(2024, 5, 15)} 
      events={events} 
      onEventClick={onEventClick} 
    />
  );
  
  await user.click(screen.getByText("Meeting"));
  expect(onEventClick).toHaveBeenCalledWith(events[0]);
});

test("shows multiple events and overflow", () => {
  const events = Array.from({ length: 5 }, (_, i) => ({
    id: `${i + 1}`,
    title: `Event ${i + 1}`,
    start: new Date(2024, 5, 15),
    end: new Date(2024, 5, 15)
  }));
  
  render(<Calendar defaultValue={new Date(2024, 5, 15)} events={events} />);
  
  expect(screen.getByText("Event 1")).toBeInTheDocument();
  expect(screen.getByText("Event 2")).toBeInTheDocument();
  expect(screen.getByText("Event 3")).toBeInTheDocument();
  expect(screen.getByText("+2 more")).toBeInTheDocument();
});

test("respects disabled date function", async () => {
  const user = userEvent.setup();
  const onChange = vi.fn();
  const disabledDate = (date: Date) => date.getDate() === 15;
  
  render(
    <Calendar 
      defaultValue={new Date(2024, 5, 10)} 
      onChange={onChange}
      disabledDate={disabledDate}
    />
  );
  
  const disabledDay = screen.getByText("15").closest(".calendar-date");
  expect(disabledDay).toHaveClass("calendar-date-disabled");
  
  await user.click(screen.getByText("15"));
  expect(onChange).not.toHaveBeenCalled();
});

test("shows week numbers when enabled", () => {
  render(<Calendar showWeekNumbers defaultValue={new Date(2024, 5, 15)} />);
  
  expect(screen.getByText("Wk")).toBeInTheDocument();
  expect(screen.getByText("24")).toBeInTheDocument(); // Week number for June 15, 2024
});

test("respects first day of week setting", () => {
  render(<Calendar firstDayOfWeek={1} />); // Monday first
  
  const weekdays = screen.getAllByText(/^(Mo|Tu|We|Th|Fr|Sa|Su)$/);
  expect(weekdays[0]).toHaveTextContent("Mo");
});

test("renders year view", () => {
  render(<Calendar mode="year" defaultValue={new Date(2024, 5, 15)} />);
  
  expect(screen.getByText("2024")).toBeInTheDocument();
  expect(screen.getByText("January")).toBeInTheDocument();
  expect(screen.getByText("December")).toBeInTheDocument();
});

test("renders decade view", () => {
  render(<Calendar mode="decade" defaultValue={new Date(2024, 5, 15)} />);
  
  expect(screen.getByText("2020-2029")).toBeInTheDocument();
  expect(screen.getByText("2019")).toBeInTheDocument();
  expect(screen.getByText("2030")).toBeInTheDocument();
});

test("uses custom locale", () => {
  const customLocale = {
    monthNames: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
    dayNames: ["S", "M", "T", "W", "T", "F", "S"],
    today: "Aujourd'hui"
  };
  
  render(<Calendar defaultValue={new Date(2024, 5, 15)} locale={customLocale} />);
  
  expect(screen.getByText("Jun 2024")).toBeInTheDocument();
  expect(screen.getByText("S")).toBeInTheDocument();
});

test("uses custom cell renderer", () => {
  const cellRender = (date: Date) => (
    <div>Custom {date.getDate()}</div>
  );
  
  render(<Calendar defaultValue={new Date(2024, 5, 15)} cellRender={cellRender} />);
  
  expect(screen.getByText("Custom 15")).toBeInTheDocument();
});

test("uses custom header renderer", () => {
  const headerRender = (date: Date) => (
    <div>Custom Header {date.getFullYear()}</div>
  );
  
  render(<Calendar defaultValue={new Date(2024, 5, 15)} headerRender={headerRender} />);
  
  expect(screen.getByText("Custom Header 2024")).toBeInTheDocument();
});

test("works in controlled mode", () => {
  const onChange = vi.fn();
  render(<Calendar value={new Date(2024, 5, 15)} onChange={onChange} />);
  
  const selectedDate = screen.getByText("15").closest(".calendar-date");
  expect(selectedDate).toHaveClass("calendar-date-selected");
});

test("shows all day events correctly", () => {
  const events = [
    {
      id: "1",
      title: "All Day Event",
      start: new Date(2024, 5, 15, 0, 0, 0),
      end: new Date(2024, 5, 15, 23, 59, 59),
      allDay: true
    }
  ];
  
  render(<Calendar defaultValue={new Date(2024, 5, 15)} events={events} />);
  
  expect(screen.getByText("All Day Event")).toBeInTheDocument();
});

test("applies event colors", () => {
  const events = [
    {
      id: "1",
      title: "Colored Event",
      start: new Date(2024, 5, 15),
      end: new Date(2024, 5, 15),
      color: "#ff0000"
    }
  ];
  
  render(<Calendar defaultValue={new Date(2024, 5, 15)} events={events} />);
  
  const eventElement = screen.getByText("Colored Event");
  expect(eventElement).toHaveStyle({ backgroundColor: "#ff0000" });
});