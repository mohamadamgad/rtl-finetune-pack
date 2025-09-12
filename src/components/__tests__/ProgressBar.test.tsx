import { render, screen } from "@testing-library/react";
import { ProgressBar } from "../ProgressBar";

test("renders with correct progress value", () => {
    render(<ProgressBar value={50} />);
    const progressbar = screen.getByRole("progressbar");
    expect(progressbar).toHaveAttribute("aria-valuenow", "50");
    expect(progressbar).toHaveAttribute("aria-valuemax", "100");
});

test("calculates percentage correctly", () => {
    render(<ProgressBar value={25} max={100} />);
    const bar = screen.getByRole("progressbar").querySelector(".progress-bar");
    expect(bar).toHaveStyle({ width: "25%" });
});

test("handles custom max value", () => {
    render(<ProgressBar value={5} max={10} />);
    const progressbar = screen.getByRole("progressbar");
    expect(progressbar).toHaveAttribute("aria-valuemax", "10");
    const bar = progressbar.querySelector(".progress-bar");
    expect(bar).toHaveStyle({ width: "50%" });
});

test("shows label when enabled", () => {
    render(<ProgressBar value={75} showLabel />);
    expect(screen.getByText("75%")).toBeInTheDocument();
});

test("shows custom label", () => {
    render(<ProgressBar value={30} showLabel label="Loading files..." />);
    expect(screen.getByText("Loading files...")).toBeInTheDocument();
});

test("applies variant classes", () => {
    render(<ProgressBar value={50} variant="success" />);
    expect(screen.getByRole("progressbar")).toHaveClass("progress-success");
});