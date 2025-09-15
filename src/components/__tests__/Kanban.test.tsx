import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Kanban } from "../Kanban";

const mockColumns = [
  {
    id: "todo",
    title: "To Do",
    cards: [
      {
        id: "card1",
        title: "Task 1",
        description: "First task",
        priority: "high" as const,
        assignee: "John Doe",
        tags: ["urgent", "frontend"]
      },
      {
        id: "card2", 
        title: "Task 2",
        dueDate: new Date("2024-12-01")
      }
    ],
    limit: 5
  },
  {
    id: "inprogress",
    title: "In Progress", 
    cards: [
      {
        id: "card3",
        title: "Task 3",
        description: "Task in progress"
      }
    ]
  },
  {
    id: "done",
    title: "Done",
    cards: []
  }
];

test("renders kanban board with columns", () => {
  render(<Kanban columns={mockColumns} />);
  
  expect(screen.getByText("To Do")).toBeInTheDocument();
  expect(screen.getByText("In Progress")).toBeInTheDocument();
  expect(screen.getByText("Done")).toBeInTheDocument();
});

test("renders cards in columns", () => {
  render(<Kanban columns={mockColumns} />);
  
  expect(screen.getByText("Task 1")).toBeInTheDocument();
  expect(screen.getByText("Task 2")).toBeInTheDocument();
  expect(screen.getByText("Task 3")).toBeInTheDocument();
});

test("shows card details", () => {
  render(<Kanban columns={mockColumns} />);
  
  expect(screen.getByText("First task")).toBeInTheDocument();
  expect(screen.getByText("high")).toBeInTheDocument();
  expect(screen.getByText("urgent")).toBeInTheDocument();
  expect(screen.getByText("frontend")).toBeInTheDocument();
});

test("shows column counts", () => {
  render(<Kanban columns={mockColumns} />);
  
  expect(screen.getByText("2")).toBeInTheDocument(); // To Do count
  expect(screen.getByText("1")).toBeInTheDocument(); // In Progress count
  expect(screen.getByText("0")).toBeInTheDocument(); // Done count
});

test("shows column limits when enabled", () => {
  render(<Kanban columns={mockColumns} showColumnLimits />);
  
  expect(screen.getByText("2 / 5")).toBeInTheDocument(); // To Do with limit
});

test("handles card clicks", async () => {
  const user = userEvent.setup();
  const onCardClick = vi.fn();
  render(<Kanban columns={mockColumns} onCardClick={onCardClick} />);
  
  await user.click(screen.getByText("Task 1"));
  expect(onCardClick).toHaveBeenCalledWith(mockColumns[0].cards[0]);
});

test("shows card actions when not readonly", () => {
  render(<Kanban columns={mockColumns} onCardEdit={vi.fn()} onCardDelete={vi.fn()} />);
  
  expect(screen.getAllByLabelText("Edit card")).toHaveLength(3);
  expect(screen.getAllByLabelText("Delete card")).toHaveLength(3);
});

test("handles card edit", async () => {
  const user = userEvent.setup();
  const onCardEdit = vi.fn();
  render(<Kanban columns={mockColumns} onCardEdit={onCardEdit} />);
  
  const editButtons = screen.getAllByLabelText("Edit card");
  await user.click(editButtons[0]);
  
  expect(onCardEdit).toHaveBeenCalledWith(mockColumns[0].cards[0]);
});

test("handles card delete", async () => {
  const user = userEvent.setup();
  const onCardDelete = vi.fn();
  render(<Kanban columns={mockColumns} onCardDelete={onCardDelete} />);
  
  const deleteButtons = screen.getAllByLabelText("Delete card");
  await user.click(deleteButtons[0]);
  
  expect(onCardDelete).toHaveBeenCalledWith("card1");
});

test("shows add card button", () => {
  render(<Kanban columns={mockColumns} onAddCard={vi.fn()} />);
  
  expect(screen.getAllByLabelText("Add card")).toHaveLength(3);
});

test("handles add card", async () => {
  const user = userEvent.setup();
  const onAddCard = vi.fn();
  render(<Kanban columns={mockColumns} onAddCard={onAddCard} />);
  
  const addButtons = screen.getAllByLabelText("Add card");
  await user.click(addButtons[0]);
  
  expect(onAddCard).toHaveBeenCalledWith("todo");
});

test("shows add column button", () => {
  render(<Kanban columns={mockColumns} onAddColumn={vi.fn()} />);
  
  expect(screen.getByText("+ Add Column")).toBeInTheDocument();
});

test("handles add column", async () => {
  const user = userEvent.setup();
  const onAddColumn = vi.fn();
  render(<Kanban columns={mockColumns} onAddColumn={onAddColumn} />);
  
  await user.click(screen.getByText("+ Add Column"));
  expect(onAddColumn).toHaveBeenCalled();
});

test("shows assignee initials", () => {
  render(<Kanban columns={mockColumns} />);
  
  expect(screen.getByText("J")).toBeInTheDocument(); // John Doe's initial
});

test("shows due dates", () => {
  render(<Kanban columns={mockColumns} />);
  
  expect(screen.getByText(/12\/1\/2024/)).toBeInTheDocument();
});

test("highlights overdue tasks", () => {
  const overdueColumns = [
    {
      id: "overdue",
      title: "Overdue",
      cards: [
        {
          id: "overdue1",
          title: "Overdue Task",
          dueDate: new Date("2020-01-01") // Past date
        }
      ]
    }
  ];
  
  render(<Kanban columns={overdueColumns} />);
  
  const dueDateElement = screen.getByText(/1\/1\/2020/).closest('.kanban-card-due-date');
  expect(dueDateElement).toHaveClass("kanban-card-overdue");
});

test("is readonly when readonly prop is true", () => {
  render(<Kanban columns={mockColumns} readonly onCardEdit={vi.fn()} onCardDelete={vi.fn()} />);
  
  expect(screen.queryByLabelText("Edit card")).not.toBeInTheDocument();
  expect(screen.queryByLabelText("Delete card")).not.toBeInTheDocument();
});

test("shows priority colors", () => {
  render(<Kanban columns={mockColumns} />);
  
  const priorityElement = screen.getByText("high");
  expect(priorityElement).toHaveStyle({ backgroundColor: "#fa541c" });
});

test("handles keyboard navigation", async () => {
  const user = userEvent.setup();
  const onCardClick = vi.fn();
  render(<Kanban columns={mockColumns} onCardClick={onCardClick} />);
  
  const card = screen.getByLabelText("Card: Task 1");
  card.focus();
  await user.keyboard("{Enter}");
  
  expect(onCardClick).toHaveBeenCalledWith(mockColumns[0].cards[0]);
});

test("uses custom card renderer", () => {
  const cardRender = (card: any) => <div>Custom {card.title}</div>;
  render(<Kanban columns={mockColumns} cardRender={cardRender} />);
  
  expect(screen.getByText("Custom Task 1")).toBeInTheDocument();
});

test("uses custom column header renderer", () => {
  const columnHeaderRender = (column: any) => <div>Custom {column.title}</div>;
  render(<Kanban columns={mockColumns} columnHeaderRender={columnHeaderRender} />);
  
  expect(screen.getByText("Custom To Do")).toBeInTheDocument();
});

test("shows collapsed columns", () => {
  const collapsedColumns = [
    { ...mockColumns[0], collapsed: true }
  ];
  
  render(<Kanban columns={collapsedColumns} allowColumnCollapse />);
  
  const column = screen.getByText("To Do").closest(".kanban-column");
  expect(column).toHaveClass("kanban-column-collapsed");
});

test("shows over-limit styling", () => {
  const overLimitColumns = [
    {
      ...mockColumns[0],
      limit: 1, // Less than current card count (2)
    }
  ];
  
  render(<Kanban columns={overLimitColumns} />);
  
  const column = screen.getByText("To Do").closest(".kanban-column");
  expect(column).toHaveClass("kanban-column-over-limit");
});

test("handles drag and drop operations", () => {
  const onCardMove = vi.fn();
  render(<Kanban columns={mockColumns} onCardMove={onCardMove} />);
  
  const cards = screen.getAllByRole("button");
  const firstCard = cards.find(card => card.getAttribute("aria-label")?.includes("Task 1"));
  
  expect(firstCard).toHaveAttribute("draggable", "true");
});

test("renders cover images", () => {
  const columnsWithImages = [
    {
      id: "visual",
      title: "Visual",
      cards: [
        {
          id: "card-with-image",
          title: "Visual Task",
          coverImage: "https://example.com/image.jpg"
        }
      ]
    }
  ];
  
  render(<Kanban columns={columnsWithImages} />);
  
  const image = screen.getByRole("img");
  expect(image).toHaveAttribute("src", "https://example.com/image.jpg");
});

test("renders custom content in cards", () => {
  const columnsWithCustomContent = [
    {
      id: "custom",
      title: "Custom",
      cards: [
        {
          id: "custom-card",
          title: "Custom Task",
          customContent: <div>Custom Content</div>
        }
      ]
    }
  ];
  
  render(<Kanban columns={columnsWithCustomContent} />);
  
  expect(screen.getByText("Custom Content")).toBeInTheDocument();
});