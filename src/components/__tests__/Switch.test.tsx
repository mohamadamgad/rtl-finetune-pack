import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Switch } from "../Switch";

test("click toggles the switch", async () => {
  const user = userEvent.setup();
  const handle = vi.fn();
  render(<Switch checked={false} onChange={handle} label="Notifications" id="notif" />);

  const sw = screen.getByRole("switch", { name: /notifications/i });
  await user.click(sw);
  expect(handle).toHaveBeenCalledWith(true);
});

test("keyboard space/enter toggles", async () => {
  const user = userEvent.setup();
  const handle = vi.fn();
  render(<Switch checked={true} onChange={handle} label="Wifi" id="wifi" />);

  const sw = screen.getByRole("switch", { name: /wifi/i });
  await user.keyboard("[Space]");
  await user.keyboard("{Enter}");
  expect(handle).toHaveBeenCalledWith(false);
  expect(handle).toHaveBeenCalledWith(false);
});

test("disabled cannot be toggled", async () => {
  const user = userEvent.setup();
  const handle = vi.fn();
  render(<Switch checked={false} onChange={handle} label="Airplane mode" disabled />);

  const sw = screen.getByRole("switch", { name: /airplane mode/i });
  expect(sw).toHaveAttribute("aria-disabled", "true");
  await user.click(sw);
  await user.keyboard("[Space]");
  expect(handle).not.toHaveBeenCalled();
});
