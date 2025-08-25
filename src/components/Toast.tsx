import * as React from "react";

export function Toast({ message, duration = 2000 }: { message: string; duration?: number }) {
  const [open, setOpen] = React.useState(true);
  const hoverRef = React.useRef(false);
  React.useEffect(() => {
    if (!open) return;
    let remaining = duration;
    let start = Date.now();
    let timer: number | undefined;

    const tick = () => {
      timer = window.setTimeout(() => {
        if (hoverRef.current) {
          start = Date.now();
          tick();
        } else {
          const elapsed = Date.now() - start;
          remaining -= elapsed;
          if (remaining <= 0) setOpen(false);
          else {
            start = Date.now();
            tick();
          }
        }
      }, 50);
    };
    tick();
    return () => clearTimeout(timer);
  }, [duration, open]);

  if (!open) return null;
  return (
    <div
      role="status"
      onMouseEnter={() => (hoverRef.current = true)}
      onMouseLeave={() => (hoverRef.current = false)}
    >
      {message}
    </div>
  );
}
