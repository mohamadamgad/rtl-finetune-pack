import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { SearchBox } from "../SearchBox";

const mockSuggestions = [
  { id: "1", label: "Apple", value: "apple", category: "Fruits" },
  { id: "2", label: "Banana", value: "banana", category: "Fruits" },
  { id: "3", label: "Carrot", value: "carrot", category: "Vegetables" },
  { id: "4", label: "Apple Pie", value: "apple-pie", category: "Desserts" },
];

test("renders search input", () => {
  render(<SearchBox />);
  
  expect(screen.getByRole("combobox")).toBeInTheDocument();
  expect(screen.getByPlaceholderText("Search...")).toBeInTheDocument();
});

test("handles user input", async () => {
  const user = userEvent.setup();
  const onChange = vi.fn();
  render(<SearchBox onChange={onChange} debounceMs={0} />);
  
  const input = screen.getByRole("combobox");
  await user.type(input, "a");
  
  expect(screen.queryByText("Fruits")).not.toBeInTheDocument();
  expect(screen.queryByText("Desserts")).not.toBeInTheDocument();
});

test("highlights matching text", async () => {
  const user = userEvent.setup();
  render(<SearchBox suggestions={mockSuggestions} highlightMatch />);
  
  const input = screen.getByRole("combobox");
  await user.type(input, "app");
  
  const highlighted = document.querySelector(".search-box-highlight");
  expect(highlighted).toBeInTheDocument();
  expect(highlighted).toHaveTextContent("app");
});

test("respects maxSuggestions limit", async () => {
  const user = userEvent.setup();
  render(<SearchBox suggestions={mockSuggestions} maxSuggestions={2} />);
  
  const input = screen.getByRole("combobox");
  await user.type(input, "a");
  
  const suggestions = screen.getAllByRole("option");
  expect(suggestions).toHaveLength(2);
});

test("shows empty text when no suggestions", async () => {
  const user = userEvent.setup();
  render(<SearchBox suggestions={[]} emptyText="No results found" />);
  
  const input = screen.getByRole("combobox");
  await user.type(input, "xyz");
  
  expect(screen.getByText("No results found")).toBeInTheDocument();
});

test("handles debounced onChange", async () => {
  const user = userEvent.setup();
  const onChange = vi.fn();
  render(<SearchBox onChange={onChange} debounceMs={100} />);
  
  const input = screen.getByRole("combobox");
  await user.type(input, "test");
  
  // Should not be called immediately
  expect(onChange).not.toHaveBeenCalled();
  
  // Should be called after debounce
  await waitFor(() => {
    expect(onChange).toHaveBeenCalledWith("test");
  }, { timeout: 200 });
});

test("closes suggestions on escape", async () => {
  const user = userEvent.setup();
  render(<SearchBox suggestions={mockSuggestions} />);
  
  const input = screen.getByRole("combobox");
  await user.type(input, "app");
  
  expect(screen.getByText("Apple")).toBeInTheDocument();
  
  await user.keyboard("{Escape}");
  expect(screen.queryByText("Apple")).not.toBeInTheDocument();
});

test("works in controlled mode", () => {
  const onChange = vi.fn();
  render(<SearchBox value="controlled" onChange={onChange} />);
  
  const input = screen.getByRole("combobox");
  expect(input).toHaveValue("controlled");
});

test("shows prefix and suffix", () => {
  render(
    <SearchBox 
      prefix={<span>Prefix</span>} 
      suffix={<span>Suffix</span>} 
    />
  );
  
  expect(screen.getByText("Prefix")).toBeInTheDocument();
  expect(screen.getByText("Suffix")).toBeInTheDocument();
});

test("applies size classes", () => {
  const { container } = render(<SearchBox size="lg" />);
  expect(container.firstChild).toHaveClass("search-box-lg");
});

test("applies variant classes", () => {
  const { container } = render(<SearchBox variant="outlined" />);
  expect(container.firstChild).toHaveClass("search-box-outlined");
});

test("shows suggestion icons and descriptions", async () => {
  const user = userEvent.setup();
  const suggestionsWithExtras = [
    {
      id: "1",
      label: "Apple",
      value: "apple",
      icon: <span>🍎</span>,
      description: "A red fruit"
    }
  ];
  
  render(<SearchBox suggestions={suggestionsWithExtras} />);
  
  const input = screen.getByRole("combobox");
  await user.type(input, "app");
  
  expect(screen.getByText("🍎")).toBeInTheDocument();
  expect(screen.getByText("A red fruit")).toBeInTheDocument();
});

test("handles search button click", async () => {
  const user = userEvent.setup();
  const onSearch = vi.fn();
  render(<SearchBox onSearch={onSearch} />);
  
  const input = screen.getByRole("combobox");
  await user.type(input, "test query");
  
  const searchButton = screen.getByLabelText("Search");
  await user.click(searchButton);
  
  expect(onSearch).toHaveBeenCalledWith("test query");
});

test("handles focus and blur events", async () => {
  const user = userEvent.setup();
  const onFocus = vi.fn();
  const onBlur = vi.fn();
  render(<SearchBox onFocus={onFocus} onBlur={onBlur} suggestions={mockSuggestions} />);
  
  const input = screen.getByRole("combobox");
  await user.type(input, "app");
  
  input.focus();
  expect(onFocus).toHaveBeenCalled();
  
  input.blur();
  expect(onBlur).toHaveBeenCalled();
});

test("searches on selection when enabled", async () => {
  const user = userEvent.setup();
  const onSearch = vi.fn();
  render(<SearchBox suggestions={mockSuggestions} onSearch={onSearch} searchOnSelect />);
  
  const input = screen.getByRole("combobox");
  await user.type(input, "app");
  
  await user.click(screen.getByText("Apple"));
  
  expect(onSearch).toHaveBeenCalledWith("apple");
});

test("does not search on selection when disabled", async () => {
  const user = userEvent.setup();
  const onSearch = vi.fn();
  render(<SearchBox suggestions={mockSuggestions} onSearch={onSearch} searchOnSelect={false} />);
  
  const input = screen.getByRole("combobox");
  await user.type(input, "app");
  
  await user.click(screen.getByText("Apple"));
  
  expect(onSearch).not.toHaveBeenCalled();
});

test("has proper accessibility attributes", async () => {
  const user = userEvent.setup();
  render(<SearchBox suggestions={mockSuggestions} />);
  
  const input = screen.getByRole("combobox");
  
  expect(input).toHaveAttribute("aria-autocomplete", "list");
  expect(input).toHaveAttribute("aria-expanded", "false");
  
  await user.type(input, "app");
  
  expect(input).toHaveAttribute("aria-expanded", "true");
  expect(input).toHaveAttribute("aria-controls");
  
  await user.keyboard("{ArrowDown}");
  expect(input).toHaveAttribute("aria-activedescendant");
});.type(input, "test");
  
  expect(onChange).toHaveBeenCalledWith("test");
  expect(input).toHaveValue("test");
});

test("shows suggestions when typing", async () => {
  const user = userEvent.setup();
  render(<SearchBox suggestions={mockSuggestions} />);
  
  const input = screen.getByRole("combobox");
  await user.type(input, "app");
  
  expect(screen.getByText("Apple")).toBeInTheDocument();
  expect(screen.getByText("Apple Pie")).toBeInTheDocument();
  expect(screen.queryByText("Banana")).not.toBeInTheDocument();
});

test("filters suggestions case insensitively by default", async () => {
  const user = userEvent.setup();
  render(<SearchBox suggestions={mockSuggestions} />);
  
  const input = screen.getByRole("combobox");
  await user.type(input, "APPLE");
  
  expect(screen.getByText("Apple")).toBeInTheDocument();
  expect(screen.getByText("Apple Pie")).toBeInTheDocument();
});

test("respects case sensitive filtering", async () => {
  const user = userEvent.setup();
  render(<SearchBox suggestions={mockSuggestions} caseSensitive />);
  
  const input = screen.getByRole("combobox");
  await user.type(input, "APPLE");
  
  expect(screen.queryByText("Apple")).not.toBeInTheDocument();
});

test("handles suggestion selection", async () => {
  const user = userEvent.setup();
  const onSelect = vi.fn();
  render(<SearchBox suggestions={mockSuggestions} onSelect={onSelect} />);
  
  const input = screen.getByRole("combobox");
  await user.type(input, "app");
  
  await user.click(screen.getByText("Apple"));
  
  expect(onSelect).toHaveBeenCalledWith(mockSuggestions[0]);
  expect(input).toHaveValue("apple");
});

test("handles keyboard navigation", async () => {
  const user = userEvent.setup();
  const onSelect = vi.fn();
  render(<SearchBox suggestions={mockSuggestions} onSelect={onSelect} />);
  
  const input = screen.getByRole("combobox");
  await user.type(input, "app");
  
  await user.keyboard("{ArrowDown}");
  await user.keyboard("{ArrowDown}");
  await user.keyboard("{Enter}");
  
  expect(onSelect).toHaveBeenCalledWith(mockSuggestions[3]); // Apple Pie
});

test("handles search on enter", async () => {
  const user = userEvent.setup();
  const onSearch = vi.fn();
  render(<SearchBox onSearch={onSearch} searchOnEnter />);
  
  const input = screen.getByRole("combobox");
  await user.type(input, "test query");
  await user.keyboard("{Enter}");
  
  expect(onSearch).toHaveBeenCalledWith("test query");
});

test("shows clear button when clearable", async () => {
  const user = userEvent.setup();
  const onClear = vi.fn();
  render(<SearchBox clearable onClear={onClear} />);
  
  const input = screen.getByRole("combobox");
  await user.type(input, "test");
  
  const clearButton = screen.getByLabelText("Clear search");
  expect(clearButton).toBeInTheDocument();
  
  await user.click(clearButton);
  expect(onClear).toHaveBeenCalled();
  expect(input).toHaveValue("");
});

test("shows loading state", () => {
  render(<SearchBox loading />);
  
  expect(screen.getByLabelText("Loading")).toBeInTheDocument();
});

test("shows categories when enabled", async () => {
  const user = userEvent.setup();
  render(<SearchBox suggestions={mockSuggestions} showCategories />);
  
  const input = screen.getByRole("combobox");
  await user.type(input, "a");
  
  expect(screen.getByText("Fruits")).toBeInTheDocument();
  expect(screen.getByText("Desserts")).toBeInTheDocument();
});
