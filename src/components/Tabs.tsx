import * as React from "react";

export interface Tab {
  id: string;
  label: string;
  panel: React.ReactNode;
}

interface TabsProps {
  tabs: Tab[];
  defaultTabId?: string;
}

export function Tabs({ tabs, defaultTabId }: TabsProps) {
  const [active, setActive] = React.useState(defaultTabId ?? tabs[0]?.id);
  const tabRefs = React.useRef<Array<HTMLButtonElement | null>>([]);

  const index = tabs.findIndex(t => t.id === active);

  const onKeyDown = (e: React.KeyboardEvent) => {
    const count = tabs.length;
    if (!count) return;
    let next = index;
    if (e.key === "ArrowRight") next = (index + 1) % count;
    if (e.key === "ArrowLeft") next = (index - 1 + count) % count;
    if (next !== index) {
      e.preventDefault();
      const id = tabs[next].id;
      setActive(id);
      tabRefs.current[next]?.focus();
    }
  };

  return (
    <div>
      <div role="tablist" aria-label="Sections" onKeyDown={onKeyDown}>
        {tabs.map((t, i) => {
          const selected = t.id === active;
          return (
            <button
              key={t.id}
              role="tab"
              aria-selected={selected}
              aria-controls={`${t.id}-panel`}
              id={`${t.id}-tab`}
              ref={(el) => (tabRefs.current[i] = el)}
              tabIndex={selected ? 0 : -1}
              onClick={() => setActive(t.id)}
              style={{
                padding: "6px 10px",
                borderBottom: selected ? "2px solid black" : "2px solid transparent",
              }}
            >
              {t.label}
            </button>
          );
        })}
      </div>

      {tabs.map((t) =>
        t.id === active ? (
          <div
            key={t.id}
            role="tabpanel"
            id={`${t.id}-panel`}
            aria-labelledby={`${t.id}-tab`}
            style={{ paddingTop: 8 }}
          >
            {t.panel}
          </div>
        ) : null
      )}
    </div>
  );
}
