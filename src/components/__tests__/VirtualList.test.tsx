import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { VirtualList } from "../VirtualList";

function make(n: number) {
  return Array.from({ length: n }, (_, i) => `Row ${i}`);
}

test("renders only visible items and updates on scroll", async () => {
  const user = userEvent.setup();
  render(
    <VirtualList
      items={make(100)}
      itemHeight={20}
      height={100}
      renderItem={(item) => <span>{item}</span>}
    />
  );

  const items = screen.getAllByRole("listitem");
  expect(items.length).toBeGreaterThanOrEqual(5);
  expect(items[0]).toHaveTextContent("Row 0");

  const list = screen.getByRole("list");
  list.scrollTop = 200;
  list.dispatchEvent(new Event("scroll"));
  const after = screen.getAllByRole("listitem")[0];
  expect(after).toHaveTextContent(/row 10/i);
});
