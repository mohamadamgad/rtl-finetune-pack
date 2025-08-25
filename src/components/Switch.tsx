import * as React from "react";

export interface SwitchProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  id?: string;
  label?: string;
  disabled?: boolean;
}

export function Switch({ checked, onChange, id, label, disabled }: SwitchProps) {
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (disabled) return;
    if (e.key === " " || e.key === "Enter") {
      e.preventDefault();
      onChange(!checked);
    }
  };

  return (
    <div>
      {label && (
        <label htmlFor={id} style={{ marginRight: 8 }}>
          {label}
        </label>
      )}
      <div
        id={id}
        role="switch"
        aria-checked={checked}
        aria-disabled={disabled || undefined}
        tabIndex={disabled ? -1 : 0}
        onClick={() => !disabled && onChange(!checked)}
        onKeyDown={handleKeyDown}
        style={{
          width: 44,
          height: 24,
          borderRadius: 12,
          background: disabled ? "#ccc" : checked ? "#4ade80" : "#e5e7eb",
          position: "relative",
          cursor: disabled ? "not-allowed" : "pointer",
          outline: "none",
        }}
      >
        <span
          aria-hidden="true"
          style={{
            position: "absolute",
            top: 2,
            left: checked ? 22 : 2,
            width: 20,
            height: 20,
            borderRadius: "50%",
            background: "white",
            transition: "left 120ms",
          }}
        />
      </div>
    </div>
  );
}
