import * as React from "react";

export interface PopoverProps {
  content: React.ReactNode;
  title?: string;
  placement?: "top" | "bottom" | "left" | "right" | "topLeft" | "topRight" | "bottomLeft" | "bottomRight";
  trigger?: "hover" | "click" | "focus" | "manual";
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  disabled?: boolean;
  arrow?: boolean;
  offset?: number;
  children: React.ReactElement;
  closeOnClickOutside?: boolean;
}

export const Popover: React.FC<PopoverProps> = ({
  content,
  title,
  placement = "top",
  trigger = "hover",
  open: controlledOpen,
  onOpenChange,
  disabled = false,
  arrow = true,
  offset = 8,
  children,
  closeOnClickOutside = true,
}) => {
  const [internalOpen, setInternalOpen] = React.useState(false);
  const [triggerRect, setTriggerRect] = React.useState<DOMRect | null>(null);
  const popoverRef = React.useRef<HTMLDivElement>(null);
  const triggerRef = React.useRef<HTMLElement>(null);
  const timeoutRef = React.useRef<NodeJS.Timeout>();
  const popoverId = React.useId();

  const isControlled = controlledOpen !== undefined;
  const isOpen = isControlled ? controlledOpen : internalOpen;

  const setOpen = React.useCallback((newOpen: boolean) => {
    if (disabled) return;
    
    if (onOpenChange) {
      onOpenChange(newOpen);
    }
    
    if (!isControlled) {
      setInternalOpen(newOpen);
    }
  }, [disabled, isControlled, onOpenChange]);

  const updatePosition = React.useCallback(() => {
    if (triggerRef.current) {
      setTriggerRect(triggerRef.current.getBoundingClientRect());
    }
  }, []);

  const handleMouseEnter = () => {
    if (trigger === "hover") {
      clearTimeout(timeoutRef.current);
      updatePosition();
      setOpen(true);
    }
  };

  const handleMouseLeave = () => {
    if (trigger === "hover") {
      timeoutRef.current = setTimeout(() => setOpen(false), 100);
    }
  };

  const handleClick = () => {
    if (trigger === "click") {
      updatePosition();
      setOpen(!isOpen);
    }
  };

  const handleFocus = () => {
    if (trigger === "focus") {
      updatePosition();
      setOpen(true);
    }
  };

  const handleBlur = () => {
    if (trigger === "focus") {
      setOpen(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Escape" && isOpen) {
      setOpen(false);
      triggerRef.current?.focus();
    }
  };

  // Handle click outside
  React.useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        closeOnClickOutside &&
        isOpen &&
        popoverRef.current &&
        triggerRef.current &&
        !popoverRef.current.contains(event.target as Node) &&
        !triggerRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isOpen, closeOnClickOutside, setOpen]);

  // Update position on scroll/resize
  React.useEffect(() => {
    if (isOpen) {
      const handleUpdate = () => updatePosition();
      window.addEventListener("scroll", handleUpdate, true);
      window.addEventListener("resize", handleUpdate);
      
      return () => {
        window.removeEventListener("scroll", handleUpdate, true);
        window.removeEventListener("resize", handleUpdate);
      };
    }
  }, [isOpen, updatePosition]);

  const getPopoverStyles = (): React.CSSProperties => {
    if (!triggerRect) return { opacity: 0, pointerEvents: "none" };

    const styles: React.CSSProperties = {
      position: "fixed",
      zIndex: 1000,
    };

    switch (placement) {
      case "top":
        styles.left = triggerRect.left + triggerRect.width / 2;
        styles.top = triggerRect.top - offset;
        styles.transform = "translate(-50%, -100%)";
        break;
      case "bottom":
        styles.left = triggerRect.left + triggerRect.width / 2;
        styles.top = triggerRect.bottom + offset;
        styles.transform = "translate(-50%, 0)";
        break;
      case "left":
        styles.left = triggerRect.left - offset;
        styles.top = triggerRect.top + triggerRect.height / 2;
        styles.transform = "translate(-100%, -50%)";
        break;
      case "right":
        styles.left = triggerRect.right + offset;
        styles.top = triggerRect.top + triggerRect.height / 2;
        styles.transform = "translate(0, -50%)";
        break;
      default:
        break;
    }

    return styles;
  };

  const clonedChild = React.cloneElement(children, {
    ref: triggerRef,
    onMouseEnter: handleMouseEnter,
    onMouseLeave: handleMouseLeave,
    onClick: handleClick,
    onFocus: handleFocus,
    onBlur: handleBlur,
    onKeyDown: handleKeyDown,
    "aria-describedby": isOpen ? popoverId : undefined,
    "aria-expanded": trigger === "click" ? isOpen : undefined,
  });

  return (
    <>
      {clonedChild}
      {isOpen && (
        <div
          ref={popoverRef}
          id={popoverId}
          className={`popover popover-${placement} ${arrow ? "popover-arrow" : ""}`}
          style={getPopoverStyles()}
          role="tooltip"
          onMouseEnter={() => trigger === "hover" && clearTimeout(timeoutRef.current)}
          onMouseLeave={() => trigger === "hover" && handleMouseLeave()}
        >
          {title && <div className="popover-title">{title}</div>}
          <div className="popover-content">{content}</div>
          {arrow && <div className="popover-arrow-element" />}
        </div>
      )}
    </>
  );
};

Popover.displayName = "Popover";