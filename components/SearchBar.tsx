"use client";

import { Search, X } from "lucide-react";

type SearchBarProps = {
  value: string;
  onChange: (value: string) => void;
  onSubmit?: () => void | Promise<void>;
  isLoading?: boolean;
  label?: string;
  placeholder?: string;
};

export default function SearchBar({
  value,
  onChange,
  onSubmit,
  isLoading = false,
  label = "Search faculty",
  placeholder = "Try robotics, cancer imaging, or low-power computing",
}: SearchBarProps) {
  const handleSubmit = () => {
    if (onSubmit) {
      void onSubmit();
    }
  };

  return (
    <form
      role="search"
      onSubmit={(event) => {
        event.preventDefault();
        handleSubmit();
      }}
      className="w-full"
    >
      <label htmlFor="faculty-search" className="sr-only">
        {label}
      </label>
      <div className="flex min-h-14 items-center border border-[var(--brand-line-strong)] bg-white shadow-[var(--shadow-soft)] focus-within:border-[var(--brand-accent)] focus-within:ring-3 focus-within:ring-[rgba(185,80,28,0.12)]">
        <Search
          aria-hidden="true"
          className="ml-4 h-5 w-5 shrink-0 text-[var(--brand-accent-strong)]"
        />
        <input
          id="faculty-search"
          type="search"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder={placeholder}
          autoComplete="off"
          className="min-w-0 flex-1 bg-transparent px-3 py-4 text-[0.95rem] text-[var(--brand-ink-strong)] outline-none placeholder:text-[#858b95]"
        />
        {value ? (
          <button
            type="button"
            aria-label="Clear search"
            onClick={() => onChange("")}
            className="mr-1 flex h-10 w-10 items-center justify-center text-[var(--brand-ink-soft)] transition hover:text-[var(--brand-ink-strong)]"
          >
            <X aria-hidden="true" className="h-4 w-4" />
          </button>
        ) : null}
        {onSubmit ? (
          <button
            type="submit"
            disabled={isLoading || value.trim().length === 0}
            className="button-primary m-1.5 min-w-24"
          >
            {isLoading ? "Searching" : "Search"}
          </button>
        ) : null}
      </div>
    </form>
  );
}
