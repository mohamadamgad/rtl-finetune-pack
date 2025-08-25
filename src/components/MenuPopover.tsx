import * as React from "react";

interface MenuPopoverProps {
  items: { id: string; label: string; onSelect: () => void }[];
}

export function MenuPopover({ items }: MenuPopoverProps) {
  const [open, setOpen] = React.useState(false);
  const btnRef = React.useRef<HTMLButtonElement | null>(null);
  const popRef = React.useRef<HTMLDivElement | null>(null);

  React.useEffect(() => {
    if (!open) return;
    const onDocClick = (e: MouseEvent) => {
      if (!popRef.current || !btnRef.current) return;
      if (popRef.current.contains(e.target as Node) || btnRef.current.contains(e.target as Node)) return;
      setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("mousedown", onDocClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDocClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div>
      <button ref={btnRef} aria-haspopup="menu" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
        Actions
      </button>
      {open && (
        <div role="menu" ref={popRef}>
          {items.map((it) => (
            <button
              key={it.id}
              role="menuitem"
              onClick={() => { it.onSelect(); setOpen(false); }}
            >
              {it.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
