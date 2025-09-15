import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Slider } from "../Slider";

test("renders slider with default value", () => {
  render(<Slider defaultValue={50} />);
  const slider = screen.getByRole("slider");
  expect(slider).toHaveAttribute("aria-valuenow", "50");
});

test("renders range slider with two thumbs", () => {
  render(<Slider range defaultValue={[25, 75]} />);
  const sliders = screen.getAllByRole("slider");
  expect(sliders).toHaveLength(2);
  expect(sliders[0]).toHaveAttribute("aria-valuenow", "25");
  expect(sliders[1]).toHaveAttribute("aria-valuenow", "75");
});

test("handles keyboard navigation", async () => {
  const user = userEvent.setup();
  const onChange = vi.fn();
  render(<Slider defaultValue={50} onChange={onChange} />);
  
  const slider = screen.getByRole("slider");
  slider.focus();
  
  await user.keyboard("{ArrowRight}");
  expect(onChange).toHaveBeenCalledWith(51);
  
  await user.keyboard("{ArrowLeft}");
  expect(onChange).toHaveBeenCalledWith(49);
});

test("handles home and end keys", async () => {
  const user = userEvent.setup();
  const onChange = vi.fn();
  render(<Slider defaultValue={50} min={0} max={100} onChange={onChange} />);
  
  const slider = screen.getByRole("slider");
  slider.focus();
  
  await user.keyboard("{Home}");
  expect(onChange).toHaveBeenCalledWith(0);
  
  await user.keyboard("{End}");
  expect(onChange).toHaveBeenCalledWith(100);
});

test("respects min and max values", () => {
  render(<Slider defaultValue={50} min={10} max={90} />);
  const slider = screen.getByRole("slider");
  expect(slider).toHaveAttribute("aria-valuemin", "10");
  expect(slider).toHaveAttribute("aria-valuemax", "90");
});

test("works in controlled mode", () => {
  const onChange = vi.fn();
  render(<Slider value={75} onChange={onChange} />);
  const slider = screen.getByRole("slider");
  expect(slider).toHaveAttribute("aria-valuenow", "75");
});

test("shows tooltip when enabled", () => {
  render(<Slider defaultValue={50} showTooltip />);
  expect(screen.getByText("50")).toBeInTheDocument();
});

test("formats tooltip with custom formatter", () => {
  const formatTooltip = (value: number) => `${value}%`;
  render(<Slider defaultValue={50} showTooltip formatTooltip={formatTooltip} />);
  expect(screen.getByText("50%")).toBeInTheDocument();
});

test("applies size classes", () => {
  const { container } = render(<Slider size="lg" />);
  expect(container.firstChild).toHaveClass("slider-lg");
});

test("applies variant classes", () => {
  const { container } = render(<Slider variant="primary" />);
  expect(container.firstChild).toHaveClass("slider-primary");
});

test("applies vertical orientation", () => {
  const { container } = render(<Slider vertical />);
  expect(container.firstChild).toHaveClass("slider-vertical");
  
  const slider = screen.getByRole("slider");
  expect(slider).toHaveAttribute("aria-orientation", "vertical");
});

test("is disabled when disabled prop is true", async () => {
  const user = userEvent.setup();
  const onChange = vi.fn();
  render(<Slider disabled onChange={onChange} />);
  
  const slider = screen.getByRole("slider");
  expect(slider).toHaveAttribute("aria-disabled", "true");
  expect(slider).toHaveAttribute("tabindex", "-1");
  
  slider.focus();
  await user.keyboard("{ArrowRight}");
  expect(onChange).not.toHaveBeenCalled();
});

test("shows marks when enabled", () => {
  const marks = { 0: "Min", 50: "Mid", 100: "Max" };
  const { container } = render(<Slider marks={marks} />);
  
  expect(screen.getByText("Min")).toBeInTheDocument();
  expect(screen.getByText("Mid")).toBeInTheDocument();
  expect(screen.getByText("Max")).toBeInTheDocument();
  
  const markDots = container.querySelectorAll(".slider-mark-dot");
  expect(markDots).toHaveLength(3);
});

test("calls onChangeCommitted when dragging ends", async () => {
  const user = userEvent.setup();
  const onChangeCommitted = vi.fn();
  render(<Slider defaultValue={50} onChangeCommitted={onChangeCommitted} />);
  
  const slider = screen.getByRole("slider");
  await user.pointer([
    { target: slider, keys: "[MouseLeft>]" },
    { keys: "[/MouseLeft]" },
  ]);
  
  expect(onChangeCommitted).toHaveBeenCalled();
});