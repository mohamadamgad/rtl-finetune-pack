import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Tabs } from "../Tabs";

const tabs = [
  { id: "general", label: "General", panel: <p>General panel</p> },
  { id: "billing", label: "Billing", panel: <p>Billing panel</p> },
  { id: "team", label: "Team", panel: <p>Team panel</p> },
];

test("click changes active tab and panel", async () => {
  const user = userEvent.setup();
  render(<Tabs tabs={tabs} />);

  expect(screen.getByRole("tabpanel")).toHaveTextContent(/general panel/i);

  await user.click(screen.getByRole("tab", { name: /billing/i }));
  expect(screen.getByRole("tabpanel")).toHaveTextContent(/billing panel/i);
});

test("arrow keys move selection and focus", async () => {
  const user = userEvent.setup();
  render(<Tabs tabs={tabs} />);

  const first = screen.getByRole("tab", { name: /general/i });
  first.focus();
  expect(first).toHaveFocus();

  await user.keyboard("{ArrowRight}");
  expect(screen.getByRole("tab", { name: /billing/i })).toHaveFocus();
  expect(screen.getByRole("tabpanel")).toHaveTextContent(/billing panel/i);

  await user.keyboard("{ArrowLeft}");
  expect(screen.getByRole("tab", { name: /general/i })).toHaveFocus();
});
