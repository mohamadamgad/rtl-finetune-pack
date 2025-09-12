import { render, screen } from "@testing-library/react";
import { Stepper } from "../Stepper";

const mockSteps = [
    { label: "Step 1", description: "First step", completed: true },
    { label: "Step 2", description: "Second step" },
    { label: "Step 3", description: "Third step", optional: true },
];

test("renders all steps", () => {
    render(<Stepper steps={mockSteps} activeStep={1} />);
    expect(screen.getByText("Step 1")).toBeInTheDocument();
    expect(screen.getByText("Step 2")).toBeInTheDocument();
    expect(screen.getByText("Step 3")).toBeInTheDocument();
});

test("shows step descriptions", () => {
    render(<Stepper steps={mockSteps} activeStep={1} />);
    expect(screen.getByText("First step")).toBeInTheDocument();
    expect(screen.getByText("Second step")).toBeInTheDocument();
    expect(screen.getByText("Third step")).toBeInTheDocument();
});

test("shows optional indicator", () => {
    render(<Stepper steps={mockSteps} activeStep={1} />);
    expect(screen.getByText("(Optional)")).toBeInTheDocument();
});

test("applies correct step status classes", () => {
    const { container } = render(<Stepper steps={mockSteps} activeStep={1} />);

    const stepIndicators = container.querySelectorAll(".step-indicator");
    expect(stepIndicators[0]).toHaveClass("step-completed"); // completed step
    expect(stepIndicators[1]).toHaveClass("step-active"); // active step
    expect(stepIndicators[2]).toHaveClass("step-inactive"); // inactive step
});

test("shows completed icon for completed steps", () => {
    render(<Stepper steps={mockSteps} activeStep={1} />);
    expect(screen.getByText("✓")).toBeInTheDocument();
});

test("shows step numbers for non-completed steps", () => {
    render(<Stepper steps={mockSteps} activeStep={1} />);
    expect(screen.getByText("2")).toBeInTheDocument(); // active step
    expect(screen.getByText("3")).toBeInTheDocument(); // inactive step
});

test("shows error state", () => {
    const stepsWithError = [
        { label: "Step 1", completed: true },
        { label: "Step 2", error: true },
    ];

    const { container } = render(<Stepper steps={stepsWithError} activeStep={1} />);
    const errorStep = container.querySelector(".step-error");
    expect(errorStep).toBeInTheDocument();
    expect(screen.getByText("!")).toBeInTheDocument();
});

test("applies orientation classes", () => {
    const { container } = render(
        <Stepper steps={mockSteps} activeStep={1} orientation="vertical" />
    );
    expect(container.firstChild).toHaveClass("stepper-vertical");
});

test("applies variant classes", () => {
    const { container } = render(
        <Stepper steps={mockSteps} activeStep={1} variant="dots" />
    );
    expect(container.firstChild).toHaveClass("stepper-dots");
});

test("shows dots in dots variant", () => {
    const { container } = render(
        <Stepper steps={mockSteps} activeStep={1} variant="dots" />
    );
    const dots = container.querySelectorAll(".step-dot");
    expect(dots).toHaveLength(3);
});