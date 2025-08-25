import * as React from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Modal } from "../Modal";

function Wrapper() {
  const [open, setOpen] = React.useState(false);
  return (
    <div>
      <button onClick={() => setOpen(true)}>Open</button>
      <Modal open={open} onClose={() => setOpen(false)} title="Confirm">
        <p>Are you sure?</p>
      </Modal>
    </div>
  );
}

test("opens and closes via button and close button", async () => {
  const user = userEvent.setup();
  render(<Wrapper />);

  await user.click(screen.getByRole("button", { name: /open/i }));
  expect(screen.getByRole("dialog", { name: /confirm/i })).toBeInTheDocument();

  await user.click(screen.getByRole("button", { name: /close/i }));
  expect(screen.queryByRole("dialog", { name: /confirm/i })).not.toBeInTheDocument();
});

test("closes on backdrop click", async () => {
  const user = userEvent.setup();
  render(<Wrapper />);

  await user.click(screen.getByRole("button", { name: /open/i }));
  const dialog = screen.getByRole("dialog", { name: /confirm/i });

  await user.click(dialog.parentElement as HTMLElement);
  expect(screen.queryByRole("dialog", { name: /confirm/i })).not.toBeInTheDocument();
});

test("closes on Escape", async () => {
  const user = userEvent.setup();
  render(<Wrapper />);

  await user.click(screen.getByRole("button", { name: /open/i }));
  await user.keyboard("{Escape}");
  expect(screen.queryByRole("dialog", { name: /confirm/i })).not.toBeInTheDocument();
});
