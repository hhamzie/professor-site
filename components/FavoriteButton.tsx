"use client";

import { Bookmark } from "lucide-react";
import { useFavoriteProfessors } from "@/hooks/useFavoriteProfessors";

type FavoriteButtonProps = {
  slug: string;
  className?: string;
  compact?: boolean;
};

export default function FavoriteButton({
  slug,
  className = "",
  compact = false,
}: FavoriteButtonProps) {
  const { isFavorite, toggleFavorite } = useFavoriteProfessors();
  const active = isFavorite(slug);

  return (
    <button
      type="button"
      aria-pressed={active}
      aria-label={active ? "Remove from saved faculty" : "Save faculty profile"}
      onClick={(event) => {
        event.preventDefault();
        event.stopPropagation();
        toggleFavorite(slug);
      }}
      className={`inline-flex min-h-10 items-center justify-center gap-2 border px-3 py-2 text-sm font-semibold shadow-sm transition ${
        active
          ? "border-[var(--brand-accent-strong)] bg-[var(--brand-accent-soft)] text-[var(--brand-accent-strong)]"
          : "border-[var(--brand-line)] bg-[rgba(255,253,249,0.94)] text-[var(--brand-ink)] hover:border-[var(--brand-line-strong)] hover:bg-white"
      } ${compact ? "min-w-10 rounded-full px-2.5" : "rounded-[0.65rem]"} ${className}`.trim()}
    >
      <Bookmark
        aria-hidden="true"
        className="h-4 w-4"
        fill={active ? "currentColor" : "none"}
      />
      {compact ? <span className="sr-only">{active ? "Saved" : "Save"}</span> : active ? "Saved" : "Save profile"}
    </button>
  );
}
