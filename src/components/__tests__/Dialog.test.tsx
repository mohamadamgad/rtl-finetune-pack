import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Dialog } from "../Dialog";

test("renders when open", () => {
  render(
    <Dialog isOpen={true} onClose={() => { }}>
      <p>Dialog content</p>
    </Dialog>
  );
  expect(screen.getByText("Dialog content")).toBeInTheDocument();
});

test("does not render when closed", () => {
  render(
    <Dialog isOpen={false} onClose={() => { }}>
      <p>Dialog content</p>
    </Dialog>
  );
  expect(screen.queryByText("Dialog content")).not.toBeInTheDocument();
});