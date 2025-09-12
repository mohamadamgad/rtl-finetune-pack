import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Breadcrumb } from "../Breadcrumb";

const mockItems = [
    { label: "Home", href: "/" },
    { label: "Products", href: "/products" },
    { label: "Shoes", onClick: vi.fn() },
    { label: "Current Page" },
];

test("renders breadcrumb items", () => {
    render(<Breadcrumb items={mockItems} />);
    expect(screen.getByText("Home")).toBeInTheDocument();
    expect(screen.getByText("Products")).toBeInTheDocument();
    expect(screen.getByText("Shoes")).toBeInTheDocument();
    expect(screen.getByText("Current Page")).toBeInTheDocument();
});

test("renders links for items with href", () => {
    render(<Breadcrumb items={mockItems} />);
    const homeLink = screen.getByRole("link", { name: "Home" });
    expect(homeLink).toHaveAttribute("href", "/");
});

test("renders buttons for items with onClick", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    const items = [{ label: "Clickable", onClick }];

    render(<Breadcrumb items={items} />);
    const button = screen.getByRole("button", { name: "Clickable" });

    await user.click(button);
    expect(onClick).toHaveBeenCalledTimes(1);
});

test("marks last item as current", () => {
    render(<Breadcrumb items={mockItems} />);
    const currentItem = screen.getByText("Current Page");
    expect(currentItem).toHaveAttribute("aria-current", "page");
});

test("shows custom separator", () => {
    render(<Breadcrumb items={mockItems} separator=">" />);
    expect(screen.getAllByText(">")).toHaveLength(3);
});

test("truncates items when maxItems is set", () => {
    const manyItems = [
        { label: "Item 1" },
        { label: "Item 2" },
        { label: "Item 3" },
        { label: "Item 4" },
        { label: "Item 5" },
    ];

    render(<Breadcrumb items={manyItems} maxItems={4} />);
    expect(screen.getByText("Item 1")).toBeInTheDocument();
    expect(screen.getByText("...")).toBeInTheDocument();
    expect(screen.getByText("Item 4")).toBeInTheDocument();
    expect(screen.getByText("Item 5")).toBeInTheDocument();
    expect(screen.queryByText("Item 2")).not.toBeInTheDocument();
});