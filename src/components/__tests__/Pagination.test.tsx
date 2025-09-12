import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Pagination } from "../Pagination";

test("renders pagination buttons", () => {
    const onPageChange = vi.fn();
    render(<Pagination currentPage={2} totalPages={5} onPageChange={onPageChange} />);

    expect(screen.getByLabelText("Go to first page")).toBeInTheDocument();
    expect(screen.getByLabelText("Go to previous page")).toBeInTheDocument();
    expect(screen.getByLabelText("Go to next page")).toBeInTheDocument();
    expect(screen.getByLabelText("Go to last page")).toBeInTheDocument();
});

test("shows all page numbers for small page count", () => {
    const onPageChange = vi.fn();
    render(<Pagination currentPage={2} totalPages={5} onPageChange={onPageChange} />);

    expect(screen.getByLabelText("Go to page 1")).toBeInTheDocument();
    expect(screen.getByLabelText("Go to page 2")).toBeInTheDocument();
    expect(screen.getByLabelText("Go to page 3")).toBeInTheDocument();
    expect(screen.getByLabelText("Go to page 4")).toBeInTheDocument();
    expect(screen.getByLabelText("Go to page 5")).toBeInTheDocument();
});

test("shows ellipsis for large page count", () => {
    const onPageChange = vi.fn();
    render(<Pagination currentPage={5} totalPages={20} onPageChange={onPageChange} />);

    expect(screen.getAllByText("...")).toHaveLength(1);
});

test("marks current page as active", () => {
    const onPageChange = vi.fn();
    render(<Pagination currentPage={3} totalPages={5} onPageChange={onPageChange} />);

    const currentPageButton = screen.getByLabelText("Go to page 3");
    expect(currentPageButton).toHaveClass("pagination-active");
    expect(currentPageButton).toHaveAttribute("aria-current", "page");
});

test("calls onPageChange when page button is clicked", async () => {
    const user = userEvent.setup();
    const onPageChange = vi.fn();
    render(<Pagination currentPage={2} totalPages={5} onPageChange={onPageChange} />);

    await user.click(screen.getByLabelText("Go to page 4"));
    expect(onPageChange).toHaveBeenCalledWith(4);
});

test("calls onPageChange for navigation buttons", async () => {
    const user = userEvent.setup();
    const onPageChange = vi.fn();
    render(<Pagination currentPage={3} totalPages={5} onPageChange={onPageChange} />);

    await user.click(screen.getByLabelText("Go to previous page"));
    expect(onPageChange).toHaveBeenCalledWith(2);

    await user.click(screen.getByLabelText("Go to next page"));
    expect(onPageChange).toHaveBeenCalledWith(4);

    await user.click(screen.getByLabelText("Go to first page"));
    expect(onPageChange).toHaveBeenCalledWith(1);

    await user.click(screen.getByLabelText("Go to last page"));
    expect(onPageChange).toHaveBeenCalledWith(5);
});

test("disables navigation buttons at boundaries", () => {
    const onPageChange = vi.fn();

    // First page
    render(<Pagination currentPage={1} totalPages={5} onPageChange={onPageChange} />);
    expect(screen.getByLabelText("Go to first page")).toBeDisabled();
    expect(screen.getByLabelText("Go to previous page")).toBeDisabled();
});

test("hides first/last buttons when showFirstLast is false", () => {
    const onPageChange = vi.fn();
    render(
        <Pagination
            currentPage={2}
            totalPages={5}
            onPageChange={onPageChange}
            showFirstLast={false}
        />
    );

    expect(screen.queryByLabelText("Go to first page")).not.toBeInTheDocument();
    expect(screen.queryByLabelText("Go to last page")).not.toBeInTheDocument();
});

test("hides prev/next buttons when showPrevNext is false", () => {
    const onPageChange = vi.fn();
    render(
        <Pagination
            currentPage={2}
            totalPages={5}
            onPageChange={onPageChange}
            showPrevNext={false}
        />
    );

    expect(screen.queryByLabelText("Go to previous page")).not.toBeInTheDocument();
    expect(screen.queryByLabelText("Go to next page")).not.toBeInTheDocument();
});

test("applies size and variant classes", () => {
    const onPageChange = vi.fn();
    const { container } = render(
        <Pagination
            currentPage={2}
            totalPages={5}
            onPageChange={onPageChange}
            size="lg"
            variant="outlined"
        />
    );

    expect(container.firstChild).toHaveClass("pagination-lg", "pagination-outlined");
});

test("is disabled when disabled prop is true", async () => {
    const user = userEvent.setup();
    const onPageChange = vi.fn();
    render(
        <Pagination
            currentPage={2}
            totalPages={5}
            onPageChange={onPageChange}
            disabled
        />
    );

    const pageButton = screen.getByLabelText("Go to page 3");
    await user.click(pageButton);
    expect(onPageChange).not.toHaveBeenCalled();
});