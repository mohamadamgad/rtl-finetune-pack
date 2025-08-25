import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { DataTable } from "../DataTable";

const rows = [
  { id: "1", name: "Ada", age: 30 },
  { id: "2", name: "Grace", age: 28 },
  { id: "3", name: "Linus", age: 35 },
  { id: "4", name: "Brendan", age: 33 },
  { id: "5", name: "Ken", age: 40 },
  { id: "6", name: "Dennis", age: 45 },
];

test("filters by name and shows 'No results' when empty", async () => {
  const user = userEvent.setup();
  render(<DataTable rows={rows} pageSize={5} />);

  await user.type(screen.getByPlaceholderText(/search name/i), "xyz");
  expect(screen.getByText(/no results/i)).toBeInTheDocument();
});

test("sorts by column and paginates", async () => {
  const user = userEvent.setup();
  render(<DataTable rows={rows} pageSize={2} />);

  const body = screen.getByRole("table").querySelector("tbody")!;
  expect(within(body).getAllByRole("row")[0]).toHaveTextContent(/ada/i);

  await user.click(screen.getByRole("button", { name: /sort by age/i }));
  expect(within(body).getAllByRole("row")[0]).toHaveTextContent(/grace/i);

  await user.click(screen.getByRole("button", { name: /next/i }));
  expect(screen.getByText(/page 2 of/i)).toBeInTheDocument();
});
