import * as React from "react";

type ButtonVariant = "primary" | "secondary" | "ghost";

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  isLoading?: boolean;
}

const classesByVariant: Record<ButtonVariant, string> = {
  primary: "btn btn-primary",
  secondary: "btn btn-secondary",
  ghost: "btn btn-ghost",
};

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ variant = "primary", isLoading = false, disabled, children, ...rest }, ref) => {
    const isDisabled = disabled || isLoading;
    return (
      <button
        {...rest}
        ref={ref}
        className={classesByVariant[variant]}
        disabled={isDisabled}
        aria-busy={isLoading || undefined}
      >
        {isLoading ? "Loading…" : children}
      </button>
    );
  }
);
Button.displayName = "Button";
