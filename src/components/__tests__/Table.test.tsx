import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Table } from "../Table";

const mockColumns = [
  { key: "name", title: "Name", dataIndex: "name" as const, sortable: true },
  { key: "age", title: "Age", dataIndex: "age" as const, sortable: true },
  { key: "email", title: "Email", dataIndex: "email" as const },
  { 
    key: "actions", 
    title: "Actions", 
    render: (value: any, record: any) => <button>Edit {record.name}</button> 
  },
];

const mockData = [
  { id: "1", name: "John Doe", age: 30, email: "john@example.com" },
  { id: "2", name: "Jane Smith", age: 25, email: "jane@example.com" },
  { id: "3", name: "Bob Johnson", age: 35, email: "bob@example.com" },
];

test("renders table with data", () => {
  render(<Table columns={mockColumns} data={mockData} />);
  
  expect(screen.getByRole("table")).toBeInTheDocument();
  expect(screen.getByText("John Doe")).toBeInTheDocument();
  expect(screen.getByText("Jane Smith")).toBeInTheDocument();
  expect(screen.getByText("Bob Johnson")).toBeInTheDocument();
});

test("renders column headers", () => {
  render(<Table columns={mockColumns} data={mockData} />);
  
  expect(screen.getByText("Name")).toBeInTheDocument();
  expect(screen.getByText("Age")).toBeInTheDocument();
  expect(screen.getByText("Email")).toBeInTheDocument();
  expect(screen.getByText("Actions")).toBeInTheDocument();
});

test("renders custom cell content", () => {
  render(<Table columns={mockColumns} data={mockData} />);
  
  expect(screen.getByText("Edit John Doe")).toBeInTheDocument();
  expect(screen.getByText("Edit Jane Smith")).toBeInTheDocument();
  expect(screen.getByText("Edit Bob Johnson")).toBeInTheDocument();
});

test("shows empty message when no data", () => {
  render(<Table columns={mockColumns} data={[]} emptyText="No records found" />);
  expect(screen.getByText("No records found")).toBeInTheDocument();
});

test("shows loading state", () => {
  render(<Table columns={mockColumns} data={mockData} loading />);
  expect(screen.getByRole("status", { name: /loading/i })).toBeInTheDocument();
});

test("handles sorting", async () => {
  const user = userEvent.setup();
  const onSort = vi.fn();
  render(<Table columns={mockColumns} data={mockData} onSort={onSort} />);
  
  const nameHeader = screen.getByText("Name");
  await user.click(nameHeader);
  
  expect(onSort).toHaveBeenCalledWith("name", "asc");
  
  await user.click(nameHeader);
  expect(onSort).toHaveBeenCalledWith("name", "desc");
});

test("shows sort indicators", async () => {
  const user = userEvent.setup();
  render(<Table columns={mockColumns} data={mockData} />);
  
  const nameHeader = screen.getByText("Name").closest("th");
  expect(nameHeader).toHaveTextContent("↕");
  
  await user.click(screen.getByText("Name"));
  expect(nameHeader).toHaveTextContent("↑");
  
  await user.click(screen.getByText("Name"));
  expect(nameHeader).toHaveTextContent("↓");
});

test("handles row selection", async () => {
  const user = userEvent.setup();
  const onChange = vi.fn();
  const rowSelection = { selectedRowKeys: [], onChange };
  
  render(<Table columns={mockColumns} data={mockData} rowSelection={rowSelection} />);
  
  const firstRowCheckbox = screen.getByLabelText("Select row 1");
  await user.click(firstRowCheckbox);
  
  expect(onChange).toHaveBeenCalledWith(["1"], [mockData[0]]);
});

test("handles select all", async () => {
  const user = userEvent.setup();
  const onChange = vi.fn();
  const rowSelection = { selectedRowKeys: [], onChange };
  
  render(<Table columns={mockColumns} data={mockData} rowSelection={rowSelection} />);
  
  const selectAllCheckbox = screen.getByLabelText("Select all rows");
  await user.click(selectAllCheckbox);
  
  expect(onChange).toHaveBeenCalledWith(["1", "2", "3"], mockData);
});

test("shows indeterminate state for select all", () => {
  const rowSelection = { selectedRowKeys: ["1"] };
  render(<Table columns={mockColumns} data={mockData} rowSelection={rowSelection} />);
  
  const selectAllCheckbox = screen.getByLabelText("Select all rows") as HTMLInputElement;
  expect(selectAllCheckbox.indeterminate).toBe(true);
});

test("handles row expansion", async () => {
  const user = userEvent.setup();
  const onExpand = vi.fn();
  const expandable = {
    expandedRowKeys: [],
    onExpand,
    expandedRowRender: (record: any) => <div>Expanded content for {record.name}</div>,
  };
  
  render(<Table columns={mockColumns} data={mockData} expandable={expandable} />);
  
  const expandButton = screen.getByLabelText("Expand row");
  await user.click(expandButton);
  
  expect(onExpand).toHaveBeenCalledWith(true, mockData[0]);
});

test("shows expanded content", () => {
  const expandable = {
    expandedRowKeys: ["1"],
    expandedRowRender: (record: any) => <div>Expanded content for {record.name}</div>,
  };
  
  render(<Table columns={mockColumns} data={mockData} expandable={expandable} />);
  
  expect(screen.getByText("Expanded content for John Doe")).toBeInTheDocument();
});

test("applies variant classes", () => {
  const { container } = render(<Table columns={mockColumns} data={mockData} variant="striped" />);
  expect(container.firstChild).toHaveClass("table-striped");
});

test("applies size classes", () => {
  const { container } = render(<Table columns={mockColumns} data={mockData} size="lg" />);
  expect(container.firstChild).toHaveClass("table-lg");
});

test("handles pagination", async () => {
  const user = userEvent.setup();
  const onChange = vi.fn();
  const pagination = {
    current: 1,
    pageSize: 10,
    total: 30,
    onChange,
  };
  
  render(<Table columns={mockColumns} data={mockData} pagination={pagination} />);
  
  expect(screen.getByText("Page 1 of 3")).toBeInTheDocument();
  
  const nextButton = screen.getByText("Next");
  await user.click(nextButton);
  
  expect(onChange).toHaveBeenCalledWith(2, 10);
});

test("disables pagination buttons appropriately", () => {
  const pagination = {
    current: 1,
    pageSize: 10,
    total: 30,
    onChange: vi.fn(),
  };
  
  render(<Table columns={mockColumns} data={mockData} pagination={pagination} />);
  
  expect(screen.getByText("Previous")).toBeDisabled();
  expect(screen.getByText("Next")).not.toBeDisabled();
});