import * as React from "react";

export interface DebouncedSearchInputProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "onChange"> {
  delay?: number;
  onSearch: (value: string) => void | Promise<void>;
  label?: string;
  id?: string;
}

export function DebouncedSearchInput({
  delay = 300,
  onSearch,
  label = "Search",
  id = "search",
  ...rest
}: DebouncedSearchInputProps) {
  const [value, setValue] = React.useState("");

  React.useEffect(() => {
    const handle = setTimeout(() => onSearch(value), delay);
    return () => clearTimeout(handle);
  }, [value, delay, onSearch]);

  return (
    <div>
      <label htmlFor={id}>{label}</label>
      <input
        id={id}
        role="searchbox"
        type="search"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        {...rest}
      />
    </div>
  );
}
