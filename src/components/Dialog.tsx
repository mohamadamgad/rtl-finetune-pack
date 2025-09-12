import * as React from "react";

export interface DialogProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  children: React.ReactNode;
}

export const Dialog = React.forwardRef<HTMLDivElement, DialogProps>(
  ({ isOpen, onClose, title, children }, ref) => {
    if (!isOpen) return null;

    return (
      <div className="dialog-overlay">
        <div ref={ref} className="dialog" role="dialog">
          {title && (
            <div className="dialog-header">
              <h2>{title}</h2>
              <button onClick={onClose} aria-label="Close dialog">
                ×
              </button>
            </div>
          )}
          <div className="dialog-content">
            {children}
          </div>
        </div>
      </div>
    );
  }
);
Dialog.displayName = "Dialog";