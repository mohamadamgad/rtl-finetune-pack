import { render, screen, fireEvent } from "@testing-library/react";
import { Avatar } from "../Avatar";

test("renders image when src is provided", () => {
    render(<Avatar src="https://example.com/avatar.jpg" alt="User avatar" />);
    const img = screen.getByRole("img", { name: /user avatar/i });
    expect(img.querySelector("img")).toHaveAttribute("src", "https://example.com/avatar.jpg");
});

test("shows fallback when image fails to load", () => {
    render(<Avatar src="invalid-url" alt="John Doe" />);
    const avatar = screen.getByRole("img", { name: /john doe/i });
    const img = avatar.querySelector("img");

    if (img) {
        fireEvent.error(img);
    }

    expect(screen.getByText("J")).toBeInTheDocument();
});

test("shows custom fallback", () => {
    render(<Avatar fallback="AB" alt="User" />);
    expect(screen.getByText("AB")).toBeInTheDocument();
});

test("applies size classes", () => {
    render(<Avatar size="lg" alt="Large avatar" />);
    expect(screen.getByRole("img")).toHaveClass("avatar", "avatar-lg");
});

test("shows question mark when no alt or fallback", () => {
    render(<Avatar />);
    expect(screen.getByText("?")).toBeInTheDocument();
});