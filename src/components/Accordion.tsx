import * as React from "react";

export interface AccordionItemProps {
  title: string;
  children: React.ReactNode;
  isOpen?: boolean;
  onToggle?: () => void;
}

export interface AccordionProps extends React.HTMLAttributes<HTMLDivElement> {
  items: AccordionItemProps[];
  allowMultiple?: boolean;
}

const AccordionItem: React.FC<AccordionItemProps> = ({ 
  title, 
  children, 
  isOpen = false, 
  onToggle 
}) => {
  return (
    <div className="accordion-item">
      <button
        className="accordion-header"
        onClick={onToggle}
        aria-expanded={isOpen}
      >
        {title}
      </button>
      {isOpen && (
        <div className="accordion-content">
          {children}
        </div>
      )}
    </div>
  );
};

export const Accordion = React.forwardRef<HTMLDivElement, AccordionProps>(
  ({ items, allowMultiple = false, className, ...rest }, ref) => {
    const [openItems, setOpenItems] = React.useState<string[]>([]);

    const toggleItem = (title: string) => {
      setOpenItems(prev => {
        if (allowMultiple) {
          return prev.includes(title)
            ? prev.filter(item => item !== title)
            : [...prev, title];
        } else {
          return prev.includes(title) ? [] : [title];
        }
      });
    };

    return (
      <div
        {...rest}
        ref={ref}
        className={["accordion", className].filter(Boolean).join(" ")}
      >
        {items.map((item) => (
          <AccordionItem
            key={item.title}
            title={item.title}
            isOpen={openItems.includes(item.title)}
            onToggle={() => toggleItem(item.title)}
          >
            {item.children}
          </AccordionItem>
        ))}
      </div>
    );
  }
);
Accordion.displayName = "Accordion";