import * as React from "react";

type TextVariant = "body" | "heading" | "caption" | "label";
type TextSize = "small" | "medium" | "large";

export interface TextProps extends React.HTMLAttributes<HTMLElement> {
  variant?: TextVariant;
  size?: TextSize;
  as?: keyof JSX.IntrinsicElements;
  truncate?: boolean;
}

const classesByVariant: Record<TextVariant, string> = {
  body: "text-body",
  heading: "text-heading",
  caption: "text-caption",
  label: "text-label",
};

const classesBySize: Record<TextSize, string> = {
  small: "text-small",
  medium: "text-medium",
  large: "text-large",
};

export const Text = React.forwardRef<HTMLElement, TextProps>(
  ({ variant = "body", size = "medium", as = "span", truncate = false, className, children, ...rest }, ref) => {
    const Component = as as React.ElementType;
    const classes = [
      classesByVariant[variant],
      classesBySize[size],
      truncate && "text-truncate",
      className
    ].filter(Boolean).join(" ");

    return (
      <Component
        {...rest}
        ref={ref}
        className={classes}
      >
        {children}
      </Component>
    );
  }
);
Text.displayName = "Text";