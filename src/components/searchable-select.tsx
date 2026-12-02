"use client";

import { Check, ChevronsUpDown, Search } from "lucide-react";
import { useMemo, useState } from "react";

import { cn } from "@/lib/utils";

type SearchableSelectOption = {
  label: string;
  value: string;
};

type SearchableSelectProps = {
  label: string;
  name: string;
  options: SearchableSelectOption[];
  defaultValue?: string;
  placeholder?: string;
  required?: boolean;
};

export function SearchableSelect({
  label,
  name,
  options,
  defaultValue = "",
  placeholder = "Search and select",
  required,
}: SearchableSelectProps) {
  const defaultOption = defaultValue
    ? options.find((option) => option.value === defaultValue)
    : undefined;
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState(defaultOption?.label ?? "");
  const [value, setValue] = useState(defaultOption?.value ?? "");

  const filteredOptions = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();

    if (!normalizedQuery) {
      return options;
    }

    return options.filter((option) =>
      option.label.toLowerCase().includes(normalizedQuery),
    );
  }, [options, query]);

  function selectOption(option: SearchableSelectOption) {
    setValue(option.value);
    setQuery(option.label);
    setOpen(false);
  }

  return (
    <label className="relative grid gap-2 text-sm font-medium">
      {label}
      <input name={name} type="hidden" value={value} />
      <div
        className="relative"
        onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget)) {
            setOpen(false);
          }
        }}
      >
        <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        <input
          className="flex h-9 w-full rounded-md border border-input bg-transparent px-9 py-1 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
          onChange={(event) => {
            setQuery(event.target.value);
            setValue("");
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          placeholder={placeholder}
          required={required}
          value={query}
        />
        <button
          aria-label={`Toggle ${label}`}
          className="absolute right-2 top-1/2 -translate-y-1/2 rounded-sm p-1 text-muted-foreground hover:text-foreground"
          onClick={() => setOpen((current) => !current)}
          type="button"
        >
          <ChevronsUpDown className="size-4" />
        </button>
        {open ? (
          <div className="absolute z-50 mt-1 max-h-64 w-full overflow-y-auto rounded-md border bg-popover p-1 text-popover-foreground shadow-lg">
            {filteredOptions.length ? (
              filteredOptions.map((option) => (
                <button
                  className={cn(
                    "flex w-full items-center justify-between rounded-sm px-2 py-2 text-left text-sm hover:bg-accent hover:text-accent-foreground",
                    value === option.value && "bg-accent text-accent-foreground",
                  )}
                  key={`${option.value}-${option.label}`}
                  onMouseDown={(event) => event.preventDefault()}
                  onClick={() => selectOption(option)}
                  type="button"
                >
                  <span className="truncate">{option.label}</span>
                  {value === option.value ? <Check className="size-4" /> : null}
                </button>
              ))
            ) : (
              <div className="px-2 py-2 text-sm text-muted-foreground">
                No matches found.
              </div>
            )}
          </div>
        ) : null}
      </div>
    </label>
  );
}
