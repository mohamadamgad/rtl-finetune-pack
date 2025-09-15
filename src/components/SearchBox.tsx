import * as React from "react";

export interface SearchSuggestion {
  id: string;
  label: string;
  value: string;
  category?: string;
  description?: string;
  icon?: React.ReactNode;
}

export interface SearchBoxProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "onChange" | "onSelect"> {
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  onSearch?: (value: string) => void;
  onSelect?: (suggestion: SearchSuggestion) => void;
  onClear?: () => void;
  suggestions?: SearchSuggestion[];
  loading?: boolean;
  showSuggestions?: boolean;
  maxSuggestions?: number;
  placeholder?: string;
  clearable?: boolean;
  searchOnEnter?: boolean;
  searchOnSelect?: boolean;
  debounceMs?: number;
  caseSensitive?: boolean;
  highlightMatch?: boolean;
  showCategories?: boolean;
  emptyText?: string;
  size?: "sm" | "md" | "lg";
  variant?: "default" | "filled" | "outlined";
  prefix?: React.ReactNode;
  suffix?: React.ReactNode;
}

const classesBySize: Record<NonNullable<SearchBoxProps["size"]>, string> = {
  sm: "search-box-sm",
  md: "search-box-md",
  lg: "search-box-lg",
};

const classesByVariant: Record<NonNullable<SearchBoxProps["variant"]>, string> = {
  default: "search-box-default",
  filled: "search-box-filled",
  outlined: "search-box-outlined",
};

export const SearchBox = React.forwardRef<HTMLInputElement, SearchBoxProps>(
  ({
    value: controlledValue,
    defaultValue = "",
    onChange,
    onSearch,
    onSelect,
    onClear,
    suggestions = [],
    loading = false,
    showSuggestions = true,
    maxSuggestions = 10,
    placeholder = "Search...",
    clearable = true,
    searchOnEnter = true,
    searchOnSelect = true,
    debounceMs = 300,
    caseSensitive = false,
    highlightMatch = true,
    showCategories = true,
    emptyText = "No suggestions found",
    size = "md",
    variant = "default",
    prefix,
    suffix,
    className,
    onKeyDown,
    onFocus,
    onBlur,
    ...rest
  }, ref) => {
    const [internalValue, setInternalValue] = React.useState(defaultValue);
    const [isOpen, setIsOpen] = React.useState(false);
    const [highlightedIndex, setHighlightedIndex] = React.useState(-1);
    const [filteredSuggestions, setFilteredSuggestions] = React.useState<SearchSuggestion[]>([]);
    
    const inputRef = React.useRef<HTMLInputElement>(null);
    const listRef = React.useRef<HTMLUListElement>(null);
    const debounceRef = React.useRef<NodeJS.Timeout>();
    const combinedRef = React.useMemo(() => ref || inputRef, [ref]);
    const searchBoxId = React.useId();

    const isControlled = controlledValue !== undefined;
    const currentValue = isControlled ? controlledValue : internalValue;

    const classes = `search-box ${classesBySize[size]} ${classesByVariant[variant]} ${
      isOpen ? "search-box-open" : ""
    } ${loading ? "search-box-loading" : ""} ${className || ""}`.trim();

    // Filter suggestions based on current value
    React.useEffect(() => {
      if (!currentValue.trim()) {
        setFilteredSuggestions([]);
        return;
      }

      const searchValue = caseSensitive ? currentValue : currentValue.toLowerCase();
      const filtered = suggestions
        .filter(suggestion => {
          const suggestionValue = caseSensitive ? suggestion.value : suggestion.value.toLowerCase();
          const suggestionLabel = caseSensitive ? suggestion.label : suggestion.label.toLowerCase();
          return suggestionValue.includes(searchValue) || suggestionLabel.includes(searchValue);
        })
        .slice(0, maxSuggestions);

      setFilteredSuggestions(filtered);
    }, [currentValue, suggestions, caseSensitive, maxSuggestions]);

    // Debounced onChange
    React.useEffect(() => {
      if (debounceMs > 0 && onChange) {
        clearTimeout(debounceRef.current);
        debounceRef.current = setTimeout(() => {
          onChange(currentValue);
        }, debounceMs);
      }

      return () => {
        clearTimeout(debounceRef.current);
      };
    }, [currentValue, onChange, debounceMs]);

    const updateValue = (newValue: string) => {
      if (!isControlled) {
        setInternalValue(newValue);
      }
      
      if (debounceMs === 0 && onChange) {
        onChange(newValue);
      }
    };

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const newValue = e.target.value;
      updateValue(newValue);
      setHighlightedIndex(-1);
      
      if (showSuggestions && newValue.trim()) {
        setIsOpen(true);
      } else {
        setIsOpen(false);
      }
    };

    const handleSearch = (value: string = currentValue) => {
      if (onSearch) {
        onSearch(value);
      }
      setIsOpen(false);
    };

    const handleSelect = (suggestion: SearchSuggestion) => {
      updateValue(suggestion.value);
      
      if (onSelect) {
        onSelect(suggestion);
      }
      
      if (searchOnSelect) {
        handleSearch(suggestion.value);
      }
      
      setIsOpen(false);
      setHighlightedIndex(-1);
      
      if (combinedRef && "current" in combinedRef && combinedRef.current) {
        combinedRef.current.focus();
      }
    };

    const handleClear = () => {
      updateValue("");
      setIsOpen(false);
      setHighlightedIndex(-1);
      
      if (onClear) {
        onClear();
      }
      
      if (combinedRef && "current" in combinedRef && combinedRef.current) {
        combinedRef.current.focus();
      }
    };

    const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
      if (onKeyDown) {
        onKeyDown(e);
      }

      if (!isOpen) {
        if (e.key === "ArrowDown" && filteredSuggestions.length > 0) {
          e.preventDefault();
          setIsOpen(true);
          setHighlightedIndex(0);
        }
        if (e.key === "Enter" && searchOnEnter) {
          e.preventDefault();
          handleSearch();
        }
        return;
      }

      switch (e.key) {
        case "ArrowDown":
          e.preventDefault();
          setHighlightedIndex(prev => 
            prev < filteredSuggestions.length - 1 ? prev + 1 : 0
          );
          break;
        case "ArrowUp":
          e.preventDefault();
          setHighlightedIndex(prev => 
            prev > 0 ? prev - 1 : filteredSuggestions.length - 1
          );
          break;
        case "Enter":
          e.preventDefault();
          if (highlightedIndex >= 0 && filteredSuggestions[highlightedIndex]) {
            handleSelect(filteredSuggestions[highlightedIndex]);
          } else if (searchOnEnter) {
            handleSearch();
          }
          break;
        case "Escape":
          setIsOpen(false);
          setHighlightedIndex(-1);
          break;
        case "Tab":
          setIsOpen(false);
          setHighlightedIndex(-1);
          break;
      }
    };

    const handleFocus = (e: React.FocusEvent<HTMLInputElement>) => {
      if (onFocus) {
        onFocus(e);
      }
      
      if (showSuggestions && currentValue.trim() && filteredSuggestions.length > 0) {
        setIsOpen(true);
      }
    };

    const handleBlur = (e: React.FocusEvent<HTMLInputElement>) => {
      if (onBlur) {
        onBlur(e);
      }
      
      // Delay closing to allow for suggestion clicks
      setTimeout(() => {
        setIsOpen(false);
        setHighlightedIndex(-1);
      }, 150);
    };

    const highlightText = (text: string, query: string): React.ReactNode => {
      if (!highlightMatch || !query.trim()) {
        return text;
      }

      const searchValue = caseSensitive ? query : query.toLowerCase();
      const textValue = caseSensitive ? text : text.toLowerCase();
      const index = textValue.indexOf(searchValue);

      if (index === -1) {
        return text;
      }

      return (
        <>
          {text.slice(0, index)}
          <mark className="search-box-highlight">
            {text.slice(index, index + query.length)}
          </mark>
          {text.slice(index + query.length)}
        </>
      );
    };

    const groupedSuggestions = React.useMemo(() => {
      if (!showCategories) {
        return { "": filteredSuggestions };
      }

      return filteredSuggestions.reduce((groups, suggestion) => {
        const category = suggestion.category || "";
        if (!groups[category]) {
          groups[category] = [];
        }
        groups[category].push(suggestion);
        return groups;
      }, {} as Record<string, SearchSuggestion[]>);
    }, [filteredSuggestions, showCategories]);

    // Scroll highlighted item into view
    React.useEffect(() => {
      if (highlightedIndex >= 0 && listRef.current) {
        const highlightedElement = listRef.current.children[highlightedIndex] as HTMLElement;
        if (highlightedElement) {
          highlightedElement.scrollIntoView({
            block: "nearest",
            behavior: "smooth"
          });
        }
      }
    }, [highlightedIndex]);

    return (
      <div className={classes}>
        <div className="search-box-input-wrapper">
          {prefix && <div className="search-box-prefix">{prefix}</div>}
          
          <input
            {...rest}
            ref={combinedRef}
            type="text"
            value={currentValue}
            onChange={handleInputChange}
            onKeyDown={handleKeyDown}
            onFocus={handleFocus}
            onBlur={handleBlur}
            placeholder={placeholder}
            className="search-box-input"
            autoComplete="off"
            role="combobox"
            aria-expanded={isOpen}
            aria-haspopup="listbox"
            aria-autocomplete="list"
            aria-controls={isOpen ? `${searchBoxId}-suggestions` : undefined}
            aria-activedescendant={
              highlightedIndex >= 0 ? `${searchBoxId}-option-${highlightedIndex}` : undefined
            }
          />
          
          <div className="search-box-suffix">
            {loading && (
              <div className="search-box-loading-icon" aria-label="Loading">
                ⏳
              </div>
            )}
            
            {clearable && currentValue && !loading && (
              <button
                type="button"
                className="search-box-clear"
                onClick={handleClear}
                aria-label="Clear search"
                tabIndex={-1}
              >
                ×
              </button>
            )}
            
            {suffix && <div className="search-box-custom-suffix">{suffix}</div>}
            
            <button
              type="button"
              className="search-box-search-button"
              onClick={() => handleSearch()}
              aria-label="Search"
              tabIndex={-1}
            >
              🔍
            </button>
          </div>
        </div>

        {isOpen && showSuggestions && (
          <div className="search-box-dropdown">
            {filteredSuggestions.length === 0 ? (
              <div className="search-box-empty" role="option">
                {emptyText}
              </div>
            ) : (
              <ul
                ref={listRef}
                className="search-box-suggestions"
                role="listbox"
                id={`${searchBoxId}-suggestions`}
              >
                {Object.entries(groupedSuggestions).map(([category, suggestions]) => (
                  <React.Fragment key={category}>
                    {category && showCategories && (
                      <li className="search-box-category" role="presentation">
                        {category}
                      </li>
                    )}
                    {suggestions.map((suggestion, index) => {
                      const globalIndex = filteredSuggestions.indexOf(suggestion);
                      const isHighlighted = globalIndex === highlightedIndex;
                      
                      return (
                        <li
                          key={suggestion.id}
                          className={`search-box-suggestion ${
                            isHighlighted ? "search-box-suggestion-highlighted" : ""
                          }`}
                          onClick={() => handleSelect(suggestion)}
                          role="option"
                          aria-selected={isHighlighted}
                          id={`${searchBoxId}-option-${globalIndex}`}
                        >
                          {suggestion.icon && (
                            <div className="search-box-suggestion-icon">
                              {suggestion.icon}
                            </div>
                          )}
                          
                          <div className="search-box-suggestion-content">
                            <div className="search-box-suggestion-label">
                              {highlightText(suggestion.label, currentValue)}
                            </div>
                            {suggestion.description && (
                              <div className="search-box-suggestion-description">
                                {suggestion.description}
                              </div>
                            )}
                          </div>
                        </li>
                      );
                    })}
                  </React.Fragment>
                ))}
              </ul>
            )}
          </div>
        )}
      </div>
    );
  }
);
SearchBox.displayName = "SearchBox";