import { render, screen } from "@testing-library/react";
import { Timeline } from "../Timeline";

const mockItems = [
    {
        id: "1",
        title: "First Event",
        description: "This is the first event",
        timestamp: "2024-01-01",
        variant: "success" as const,
    },
    {
        id: "2",
        title: "Second Event",
        description: "This is the second event",
        timestamp: "2024-01-02",
        variant: "warning" as const,
        icon: <span>📅</span>,
    },
    {
        id: "3",
        title: "Third Event",
        content: <div>Custom content</div>,
    },
];

test("renders timeline items", () => {
    render(<Timeline items={mockItems} />);

    expect(screen.getByText("First Event")).toBeInTheDocument();
    expect(screen.getByText("Second Event")).toBeInTheDocument();
    expect(screen.getByText("Third Event")).toBeInTheDocument();
});

test("shows descriptions when provided", () => {
    render(<Timeline items={mockItems} />);

    expect(screen.getByText("This is the first event")).toBeInTheDocument();
    expect(screen.getByText("This is the second event")).toBeInTheDocument();
});

test("shows timestamps when provided", () => {
    render(<Timeline items={mockItems} />);

    const timestamps = screen.getAllByText(/2024-01-0[12]/);
    expect(timestamps).toHaveLength(2);

    timestamps.forEach(timestamp => {
        expect(timestamp.tagName).toBe("TIME");
        expect(timestamp).toHaveAttribute("datetime");
    });
});

test("renders custom icons", () => {
    render(<Timeline items={mockItems} />);
    expect(screen.getByText("📅")).toBeInTheDocument();
});

test("renders custom content", () => {
    render(<Timeline items={mockItems} />);
    expect(screen.getByText("Custom content")).toBeInTheDocument();
});

test("applies variant classes to timeline items", () => {
    const { container } = render(<Timeline items={mockItems} />);

    const items = container.querySelectorAll(".timeline-item");
    expect(items[0]).toHaveClass("timeline-item-success");
    expect(items[1]).toHaveClass("timeline-item-warning");
    expect(items[2]).toHaveClass("timeline-item-default");
});

test("applies variant classes to timeline dots", () => {
    const { container } = render(<Timeline items={mockItems} />);

    const dots = container.querySelectorAll(".timeline-dot");
    expect(dots[0]).toHaveClass("timeline-dot-success");
    expect(dots[1]).toHaveClass("timeline-dot-warning");
    expect(dots[2]).toHaveClass("timeline-dot-default");
});

test("applies orientation classes", () => {
    const { container } = render(<Timeline items={mockItems} orientation="horizontal" />);
    expect(container.firstChild).toHaveClass("timeline-horizontal");
});

test("applies alternate classes when enabled", () => {
    const { container } = render(<Timeline items={mockItems} alternate />);

    expect(container.firstChild).toHaveClass("timeline-alternate");

    const items = container.querySelectorAll(".timeline-item");
    expect(items[0]).not.toHaveClass("timeline-item-alternate");
    expect(items[1]).toHaveClass("timeline-item-alternate");
    expect(items[2]).not.toHaveClass("timeline-item-alternate");
});

test("applies size classes", () => {
    const { container } = render(<Timeline items={mockItems} size="lg" />);
    expect(container.firstChild).toHaveClass("timeline-lg");
});

test("shows connectors between items", () => {
    const { container } = render(<Timeline items={mockItems} />);

    const connectors = container.querySelectorAll(".timeline-connector");
    // Should have connectors for all items except the last one
    expect(connectors).toHaveLength(mockItems.length - 1);
});

test("does not show connector for last item", () => {
    const singleItem = [{ id: "1", title: "Only Event" }];
    const { container } = render(<Timeline items={singleItem} />);

    const connectors = container.querySelectorAll(".timeline-connector");
    expect(connectors).toHaveLength(0);
});

test("has proper accessibility attributes", () => {
    render(<Timeline items={mockItems} />);

    expect(screen.getByRole("list")).toBeInTheDocument();
    expect(screen.getAllByRole("listitem")).toHaveLength(3);
});