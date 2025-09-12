import * as React from "react";

export interface StepperStep {
    label: string;
    description?: string;
    completed?: boolean;
    error?: boolean;
    optional?: boolean;
}

export interface StepperProps extends React.HTMLAttributes<HTMLDivElement> {
    steps: StepperStep[];
    activeStep: number;
    orientation?: "horizontal" | "vertical";
    variant?: "default" | "dots" | "progress";
}

const classesByOrientation: Record<NonNullable<StepperProps["orientation"]>, string> = {
    horizontal: "stepper stepper-horizontal",
    vertical: "stepper stepper-vertical",
};

const classesByVariant: Record<NonNullable<StepperProps["variant"]>, string> = {
    default: "stepper-default",
    dots: "stepper-dots",
    progress: "stepper-progress",
};

export const Stepper = React.forwardRef<HTMLDivElement, StepperProps>(
    ({
        steps,
        activeStep,
        orientation = "horizontal",
        variant = "default",
        className,
        ...rest
    }, ref) => {
        const classes = `${classesByOrientation[orientation]} ${classesByVariant[variant]} ${className || ""}`.trim();

        const getStepStatus = (index: number, step: StepperStep) => {
            if (step.error) return "error";
            if (step.completed || index < activeStep) return "completed";
            if (index === activeStep) return "active";
            return "inactive";
        };

        return (
            <div {...rest} ref={ref} className={classes} role="list">
                {steps.map((step, index) => {
                    const status = getStepStatus(index, step);
                    const isLast = index === steps.length - 1;

                    return (
                        <div key={index} className="stepper-step" role="listitem">
                            <div className={`step-indicator step-${status}`}>
                                {variant === "dots" ? (
                                    <div className="step-dot" />
                                ) : status === "completed" ? (
                                    <span className="step-icon">✓</span>
                                ) : status === "error" ? (
                                    <span className="step-icon">!</span>
                                ) : (
                                    <span className="step-number">{index + 1}</span>
                                )}
                            </div>

                            <div className="step-content">
                                <div className="step-label">
                                    {step.label}
                                    {step.optional && (
                                        <span className="step-optional">(Optional)</span>
                                    )}
                                </div>
                                {step.description && (
                                    <div className="step-description">{step.description}</div>
                                )}
                            </div>

                            {!isLast && orientation === "horizontal" && (
                                <div className={`step-connector step-connector-${status === "completed" ? "completed" : "inactive"}`} />
                            )}

                            {!isLast && orientation === "vertical" && (
                                <div className={`step-connector-vertical step-connector-${status === "completed" ? "completed" : "inactive"}`} />
                            )}
                        </div>
                    );
                })}
            </div>
        );
    }
);
Stepper.displayName = "Stepper";