import * as React from "react";

interface ComboboxProps {
  options: string[];
  onSelect: (value: string) => void;
  label?: string;
  id?: string;
}

export function Combobox({ options, onSelect, label = "Choose", id = "combo" }: ComboboxProps) {
  const [input, setInput] = React.useState("");
  const [open, setOpen] = React.useState(false);
  const [activeIndex, setActiveIndex] = React.useState<number>(-1);

  const filtered = options.filter(o => o.toLowerCase().includes(input.toLowerCase()));

  const commit = (value: string) => {
    setInput(value);
    setOpen(false);
    onSelect(value);
  };

  return (
    <div>
      <label htmlFor={id}>{label}</label>
      <input
        id={id}
        role="combobox"
        aria-expanded={open}
        aria-controls={`${id}-listbox`}
        aria-autocomplete="list"
        value={input}
        onChange={(e) => { setInput(e.target.value); setOpen(true); setActiveIndex(-1); }}
        onKeyDown={(e) => {
          if (!open && (e.key === "ArrowDown" || e.key === "ArrowUp")) setOpen(true);
          if (e.key === "ArrowDown") setActiveIndex((i) => Math.min(i + 1, filtered.length - 1));
          if (e.key === "ArrowUp") setActiveIndex((i) => Math.max(i - 1, 0));
          if (e.key === "Enter" && activeIndex >= 0) commit(filtered[activeIndex]);
          if (e.key === "Escape") setOpen(false);
        }}
        onBlur={() => setTimeout(() => setOpen(false), 100)}
      />
      {open && (
        <ul role="listbox" id={`${id}-listbox`}>
          {filtered.length ? (
            filtered.map((o, i) => (
              <li
                key={o}
                role="option"
                aria-selected={i === activeIndex}
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => commit(o)}
              >
                {o}
              </li>
            ))
          ) : (
            <li role="option" aria-disabled="true">No matches</li>
          )}
        </ul>
      )}
    </div>
  );
}
