import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ColorPicker } from "../ColorPicker";

test("renders color picker trigger", () => {
  render(<ColorPicker />);
  expect(screen.getByRole("button", { name: /open color picker/i })).toBeInTheDocument();
});

test("opens panel on trigger click", async () => {
  const user = userEvent.setup();
  render(<ColorPicker />);
  
  const trigger = screen.getByRole("button", { name: /open color picker/i });
  await user.click(trigger);
  
  expect(screen.getByRole("dialog", { name: /color picker/i })).toBeInTheDocument();
  expect(trigger).toHaveAttribute("aria-expanded", "true");
});

test("closes panel on outside click", async () => {
  const user = userEvent.setup();
  render(
    <div>
      <ColorPicker />
      <button>Outside button</button>
    </div>
  );
  
  await user.click(screen.getByRole("button", { name: /open color picker/i }));
  expect(screen.getByRole("dialog")).toBeInTheDocument();
  
  await user.click(screen.getByText("Outside button"));
  expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
});

test("shows color input when enabled", async () => {
  const user = userEvent.setup();
  render(<ColorPicker showInput />);
  
  await user.click(screen.getByRole("button", { name: /open color picker/i }));
  expect(screen.getByLabelText("Color value input")).toBeInTheDocument();
});

test("handles color input change", async () => {
  const user = userEvent.setup();
  const onChange = vi.fn();
  render(<ColorPicker showInput onChange={onChange} />);
  
  await user.click(screen.getByRole("button", { name: /open color picker/i }));
  
  const input = screen.getByLabelText("Color value input");
  await user.clear(input);
  await user.type(input, "#FF0000");
  await user.keyboard("{Enter}");
  
  expect(onChange).toHaveBeenCalledWith("#FF0000");
});

test("shows preset colors when enabled", async () => {
  const user = userEvent.setup();
  const presets = ["#FF0000", "#00FF00", "#0000FF"];
  render(<ColorPicker showPresets presets={presets} />);
  
  await user.click(screen.getByRole("button", { name: /open color picker/i }));
  
  expect(screen.getByText("Presets")).toBeInTheDocument();
  expect(screen.getByLabelText("Select color #FF0000")).toBeInTheDocument();
  expect(screen.getByLabelText("Select color #00FF00")).toBeInTheDocument();
  expect(screen.getByLabelText("Select color #0000FF")).toBeInTheDocument();
});

test("selects preset color", async () => {
  const user = userEvent.setup();
  const onChange = vi.fn();
  const presets = ["#FF0000", "#00FF00"];
  render(<ColorPicker showPresets presets={presets} onChange={onChange} />);
  
  await user.click(screen.getByRole("button", { name: /open color picker/i }));
  await user.click(screen.getByLabelText("Select color #FF0000"));
  
  expect(onChange).toHaveBeenCalledWith("#FF0000");
});

test("shows current color in different formats", async () => {
  const user = userEvent.setup();
  render(<ColorPicker value="#FF0000" format="rgb" />);
  
  await user.click(screen.getByRole("button", { name: /open color picker/i }));
  expect(screen.getByText("rgb(255, 0, 0)")).toBeInTheDocument();
});

test("works in controlled mode", () => {
  const onChange = vi.fn();
  render(<ColorPicker value="#00FF00" onChange={onChange} />);
  
  const swatch = document.querySelector(".color-picker-swatch") as HTMLElement;
  expect(swatch).toHaveStyle({ backgroundColor: "#00FF00" });
});

test("handles keyboard navigation", async () => {
  const user = userEvent.setup();
  render(<ColorPicker />);
  
  const trigger = screen.getByRole("button", { name: /open color picker/i });
  trigger.focus();
  
  await user.keyboard("{Enter}");
  expect(screen.getByRole("dialog")).toBeInTheDocument();
  
  await user.keyboard("{Escape}");
  expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
});

test("is disabled when disabled prop is true", async () => {
  const user = userEvent.setup();
  const onChange = vi.fn();
  render(<ColorPicker disabled onChange={onChange} />);
  
  const trigger = screen.getByRole("button", { name: /open color picker/i });
  expect(trigger).toHaveAttribute("aria-disabled", "true");
  expect(trigger).toHaveAttribute("tabindex", "-1");
  
  await user.click(trigger);
  expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  expect(onChange).not.toHaveBeenCalled();
});

test("applies size classes", () => {
  const { container } = render(<ColorPicker size="lg" />);
  expect(container.firstChild).toHaveClass("color-picker-lg");
});

test("parses RGB input correctly", async () => {
  const user = userEvent.setup();
  const onChange = vi.fn();
  render(<ColorPicker showInput onChange={onChange} />);
  
  await user.click(screen.getByRole("button", { name: /open color picker/i }));
  
  const input = screen.getByLabelText("Color value input");
  await user.clear(input);
  await user.type(input, "rgb(255, 0, 0)");
  await user.keyboard("{Enter}");
  
  expect(onChange).toHaveBeenCalledWith("#ff0000");
});

test("shows HSL format correctly", async () => {
  const user = userEvent.setup();
  render(<ColorPicker value="#FF0000" format="hsl" />);
  
  await user.click(screen.getByRole("button", { name: /open color picker/i }));
  expect(screen.getByText("hsl(0, 100%, 50%)")).toBeInTheDocument();
});

test("highlights selected preset", async () => {
  const user = userEvent.setup();
  const presets = ["#FF0000", "#00FF00"];
  render(<ColorPicker value="#FF0000" showPresets presets={presets} />);
  
  await user.click(screen.getByRole("button", { name: /open color picker/i }));
  
  const selectedPreset = screen.getByLabelText("Select color #FF0000");
  expect(selectedPreset).toHaveClass("color-picker-preset-selected");
});

test("applies placement classes", async () => {
  const user = userEvent.setup();
  render(<ColorPicker placement="top" />);
  
  await user.click(screen.getByRole("button", { name: /open color picker/i }));
  
  const panel = screen.getByRole("dialog");
  expect(panel).toHaveClass("color-picker-panel-top");
});