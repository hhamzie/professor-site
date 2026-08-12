"use client";

type FilterChipsProps = {
  options: string[];
  selected: string[];
  onToggle: (value: string) => void;
};

export default function FilterChips({
  options,
  selected,
  onToggle,
}: FilterChipsProps) {
  return (
    <div className="flex flex-wrap gap-2">
      {options.map((option) => {
        const isSelected = selected.includes(option);

        return (
          <button
            type="button"
            key={option}
            aria-pressed={isSelected}
            onClick={() => onToggle(option)}
            className={`min-h-10 border px-3 py-2 text-left text-sm transition ${
              isSelected
                ? "border-[var(--brand-ink)] bg-[var(--brand-ink)] text-white"
                : "border-[var(--brand-line)] bg-white text-[var(--brand-ink)] hover:border-[var(--brand-accent)]"
            }`}
          >
            {option}
          </button>
        );
      })}
    </div>
  );
}
