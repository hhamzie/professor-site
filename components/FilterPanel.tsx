"use client";

import { X } from "lucide-react";
import { useEffect, useRef, type KeyboardEvent } from "react";
import FilterChips from "@/components/FilterChips";

type FilterPanelProps = {
  departments: string[];
  researchAreas: string[];
  selectedDepartments: string[];
  selectedResearchAreas: string[];
  onlyPatents: boolean;
  onToggleDepartment: (value: string) => void;
  onToggleResearchArea: (value: string) => void;
  onToggleOnlyPatents: () => void;
  onClearAll: () => void;
  onClose: () => void;
};

export default function FilterPanel({
  departments,
  researchAreas,
  selectedDepartments,
  selectedResearchAreas,
  onlyPatents,
  onToggleDepartment,
  onToggleResearchArea,
  onToggleOnlyPatents,
  onClearAll,
  onClose,
}: FilterPanelProps) {
  const panelRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    closeButtonRef.current?.focus();
  }, []);

  function trapFocus(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key !== "Tab" || !panelRef.current) {
      return;
    }

    const focusableElements = Array.from(
      panelRef.current.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
      )
    );
    const firstElement = focusableElements[0];
    const lastElement = focusableElements[focusableElements.length - 1];

    if (!firstElement || !lastElement) {
      return;
    }

    if (event.shiftKey && document.activeElement === firstElement) {
      event.preventDefault();
      lastElement.focus();
    } else if (!event.shiftKey && document.activeElement === lastElement) {
      event.preventDefault();
      firstElement.focus();
    }
  }

  return (
    <div
      ref={panelRef}
      id="faculty-filters"
      role="dialog"
      aria-modal="true"
      aria-labelledby="filter-panel-title"
      onKeyDown={trapFocus}
      className="flex h-full flex-col overflow-hidden border-l border-[var(--brand-line)] bg-[var(--brand-surface-raised)] shadow-[var(--shadow-lifted)]"
    >
      <div className="flex items-start justify-between border-b border-[var(--brand-line)] px-6 py-5">
        <div>
          <p className="eyebrow">Narrow the directory</p>
          <h2 id="filter-panel-title" className="display-type mt-1 text-3xl">
            Filters
          </h2>
        </div>
        <button
          ref={closeButtonRef}
          type="button"
          onClick={onClose}
          aria-label="Close filters"
          className="button-quiet h-11 w-11 px-0"
        >
          <X aria-hidden="true" className="h-5 w-5" />
        </button>
      </div>

      <div className="flex-1 space-y-9 overflow-y-auto px-6 py-7">
        <fieldset>
          <legend className="mb-3 text-sm font-bold text-[var(--brand-ink-strong)]">
            Department
          </legend>
          <FilterChips
            options={departments}
            selected={selectedDepartments}
            onToggle={onToggleDepartment}
          />
        </fieldset>

        <fieldset>
          <legend className="mb-3 text-sm font-bold text-[var(--brand-ink-strong)]">
            Research area
          </legend>
          <FilterChips
            options={researchAreas}
            selected={selectedResearchAreas}
            onToggle={onToggleResearchArea}
          />
        </fieldset>

        <fieldset>
          <legend className="mb-3 text-sm font-bold text-[var(--brand-ink-strong)]">
            Profile details
          </legend>
          <button
            type="button"
            aria-pressed={onlyPatents}
            onClick={onToggleOnlyPatents}
            className={`min-h-10 border px-3 py-2 text-sm font-medium transition ${
              onlyPatents
                ? "border-[var(--brand-ink)] bg-[var(--brand-ink)] text-white"
                : "border-[var(--brand-line)] bg-white text-[var(--brand-ink)] hover:border-[var(--brand-accent)]"
            }`}
          >
            Patents listed
          </button>
        </fieldset>
      </div>

      <div className="flex items-center justify-between gap-4 border-t border-[var(--brand-line)] bg-[var(--brand-surface)] px-6 py-4">
        <p className="text-sm text-[var(--brand-ink-soft)]">Changes appear immediately.</p>
        <button type="button" onClick={onClearAll} className="button-secondary">
          Clear all
        </button>
      </div>
    </div>
  );
}
