import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Rating } from "../Rating";

test("renders correct number of stars", () => {
    render(<Rating value={3} max={5} />);
    expect(screen.getAllByRole("radio")).toHaveLength(5);
});

test("shows correct active stars", () => {
    render(<Rating value={3} />);
    const stars = screen.getAllByRole("radio");

    expect(stars[0]).toHaveTextContent("★");
    expect(stars[1]).toHaveTextContent("★");
    expect(stars[2]).toHaveTextContent("★");
    expect(stars[3]).toHaveTextContent("☆");
    expect(stars[4]).toHaveTextContent("☆");
});

test("calls onChange when star is clicked", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<Rating value={2} onChange={onChange} />);

    await user.click(screen.getByLabelText("4 stars"));
    expect(onChange).toHaveBeenCalledWith(4);
});

test("is readonly when specified", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<Rating value={3} onChange={onChange} readOnly />);

    await user.click(screen.getByLabelText("5 stars"));
    expect(onChange).not.toHaveBeenCalled();
});

test("handles keyboard navigation", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<Rating value={3} onChange={onChange} />);

    const star = screen.getByLabelText("3 stars");
    star.focus();
    await user.keyboard("{ArrowRight}");
    expect(onChange).toHaveBeenCalledWith(4);
});

test("applies size classes", () => {
    render(<Rating value={3} size="lg" />);
    expect(screen.getByRole("radiogroup")).toHaveClass("rating", "rating-lg");
});