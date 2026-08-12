"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Bookmark, SlidersHorizontal, X } from "lucide-react";
import FilterPanel from "@/components/FilterPanel";
import ProfessorCard from "@/components/ProfessorCard";
import SearchBar from "@/components/SearchBar";
import SiteHeader from "@/components/SiteHeader";
import { paperReferenceToSearchText, type Profile } from "@/data/profiles";
import { useFavoriteProfessors } from "@/hooks/useFavoriteProfessors";
import { useProfiles } from "@/hooks/useProfiles";

function profileSearchText(professor: Profile) {
  return [
    professor.name,
    professor.title,
    professor.department,
    professor.bio,
    ...professor.researchInterests,
    ...professor.associations,
    ...professor.grantHistory,
    ...professor.industryPartners,
    ...professor.disclosures,
    ...professor.selectedPapers.map(paperReferenceToSearchText),
    ...professor.patents,
    ...professor.keywords,
  ]
    .join(" ")
    .toLowerCase();
}

function matchesQuery(professor: Profile, query: string) {
  const normalizedQuery = query.trim().toLowerCase();

  if (!normalizedQuery) {
    return true;
  }

  const searchableText = profileSearchText(professor);
  const tokens = normalizedQuery
    .split(/[^a-z0-9]+/)
    .filter((token) => token.length > 1);

  return (
    searchableText.includes(normalizedQuery) ||
    tokens.every((token) => searchableText.includes(token))
  );
}

export default function ProfessorsPage() {
  const { profiles } = useProfiles();
  const { favoriteCount, favoriteSlugs } = useFavoriteProfessors();
  const [searchValue, setSearchValue] = useState("");
  const [showFilters, setShowFilters] = useState(false);
  const [selectedDepartments, setSelectedDepartments] = useState<string[]>([]);
  const [selectedResearchAreas, setSelectedResearchAreas] = useState<string[]>([]);
  const [onlyPatents, setOnlyPatents] = useState(false);
  const [onlyFavorites, setOnlyFavorites] = useState(false);
  const filterButtonRef = useRef<HTMLButtonElement>(null);

  const departments = useMemo(
    () =>
      [...new Set(profiles.map((profile) => profile.department))].sort((a, b) =>
        a.localeCompare(b)
      ),
    [profiles]
  );

  const researchAreas = useMemo(
    () =>
      [...new Set(profiles.flatMap((profile) => profile.researchInterests))].sort(
        (a, b) => a.localeCompare(b)
      ),
    [profiles]
  );

  useEffect(() => {
    if (!showFilters) {
      return;
    }

    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setShowFilters(false);
        requestAnimationFrame(() => filterButtonRef.current?.focus());
      }
    }

    document.addEventListener("keydown", handleEscape);
    return () => {
      document.body.style.overflow = originalOverflow;
      document.removeEventListener("keydown", handleEscape);
    };
  }, [showFilters]);

  function toggleValue(
    value: string,
    setter: React.Dispatch<React.SetStateAction<string[]>>
  ) {
    setter((current) =>
      current.includes(value)
        ? current.filter((item) => item !== value)
        : [...current, value]
    );
  }

  function clearAllFilters() {
    setSelectedDepartments([]);
    setSelectedResearchAreas([]);
    setOnlyPatents(false);
    setOnlyFavorites(false);
  }

  function closeFilters() {
    setShowFilters(false);
    requestAnimationFrame(() => filterButtonRef.current?.focus());
  }

  const filteredProfessors = useMemo(() => {
    return profiles.filter((professor) => {
      const departmentMatches =
        selectedDepartments.length === 0 ||
        selectedDepartments.includes(professor.department);
      const researchMatches =
        selectedResearchAreas.length === 0 ||
        selectedResearchAreas.some((area) => professor.researchInterests.includes(area));
      const patentMatches = !onlyPatents || professor.patents.length > 0;
      const favoriteMatches =
        !onlyFavorites || favoriteSlugs.includes(professor.slug);

      return (
        departmentMatches &&
        researchMatches &&
        patentMatches &&
        favoriteMatches &&
        matchesQuery(professor, searchValue)
      );
    });
  }, [
    favoriteSlugs,
    onlyFavorites,
    onlyPatents,
    profiles,
    searchValue,
    selectedDepartments,
    selectedResearchAreas,
  ]);

  const activeFilterCount =
    selectedDepartments.length +
    selectedResearchAreas.length +
    (onlyPatents ? 1 : 0) +
    (onlyFavorites ? 1 : 0);

  return (
    <>
      <SiteHeader />
      <main id="main-content" className="min-h-screen">
        <section className="border-b border-[var(--brand-line)] bg-[var(--brand-surface-raised)]">
          <div className="site-container py-12 sm:py-16">
            <p className="eyebrow">Faculty directory</p>
            <div className="mt-3 grid gap-5 lg:grid-cols-[minmax(0,1fr)_26rem] lg:items-end">
              <div>
                <h1 className="display-type max-w-3xl text-5xl leading-[0.98] sm:text-6xl">
                  Search by the work, not just the name.
                </h1>
                <p className="mt-5 max-w-2xl text-base leading-7 text-[var(--brand-ink-soft)] sm:text-lg">
                  Explore faculty across engineering and applied science by research
                  area, department, publication, grant, or industry connection.
                </p>
              </div>
              <p className="border-l-2 border-[var(--brand-accent)] pl-4 text-sm leading-6 text-[var(--brand-ink-soft)]">
                {profiles.length} faculty profiles spanning {departments.length} departments.
                Search updates as you type.
              </p>
            </div>
          </div>
        </section>

        <section className="site-container py-8 sm:py-10">
          <div className="grid gap-3 lg:grid-cols-[minmax(0,1fr)_auto_auto]">
            <SearchBar value={searchValue} onChange={setSearchValue} />

            <button
              ref={filterButtonRef}
              type="button"
              aria-haspopup="dialog"
              aria-expanded={showFilters}
              aria-controls="faculty-filters"
              onClick={() => setShowFilters(true)}
              className="button-secondary min-h-14 px-5"
            >
              <SlidersHorizontal aria-hidden="true" className="h-4 w-4" />
              Filters
              {activeFilterCount > 0 ? (
                <span className="min-w-6 bg-[var(--brand-ink)] px-1.5 py-0.5 text-center text-xs text-white">
                  {activeFilterCount}
                </span>
              ) : null}
            </button>

            <button
              type="button"
              aria-pressed={onlyFavorites}
              onClick={() => setOnlyFavorites((current) => !current)}
              className={`button-secondary min-h-14 px-5 ${
                onlyFavorites
                  ? "border-[var(--brand-accent-strong)] bg-[var(--brand-accent-soft)]"
                  : ""
              }`}
            >
              <Bookmark
                aria-hidden="true"
                className="h-4 w-4"
                fill={onlyFavorites ? "currentColor" : "none"}
              />
              Saved
              {favoriteCount > 0 ? <span className="text-xs">{favoriteCount}</span> : null}
            </button>
          </div>

          {activeFilterCount > 0 ? (
            <div className="mt-5 flex flex-wrap items-center gap-2" aria-label="Active filters">
              {[...selectedDepartments, ...selectedResearchAreas].map((filter) => (
                <button
                  key={filter}
                  type="button"
                  onClick={() => {
                    if (selectedDepartments.includes(filter)) {
                      toggleValue(filter, setSelectedDepartments);
                    } else {
                      toggleValue(filter, setSelectedResearchAreas);
                    }
                  }}
                  className="inline-flex min-h-9 items-center gap-1.5 border border-[var(--brand-line-strong)] bg-white px-3 text-xs font-semibold text-[var(--brand-ink)]"
                >
                  {filter}
                  <X aria-hidden="true" className="h-3.5 w-3.5" />
                </button>
              ))}
              {onlyPatents ? (
                <button
                  type="button"
                  onClick={() => setOnlyPatents(false)}
                  className="inline-flex min-h-9 items-center gap-1.5 border border-[var(--brand-line-strong)] bg-white px-3 text-xs font-semibold text-[var(--brand-ink)]"
                >
                  Patents listed <X aria-hidden="true" className="h-3.5 w-3.5" />
                </button>
              ) : null}
              <button type="button" onClick={clearAllFilters} className="button-quiet text-xs">
                Clear all
              </button>
            </div>
          ) : null}

          <div className="mb-5 mt-8 flex items-end justify-between gap-4 border-b border-[var(--brand-line)] pb-4">
            <div>
              <p className="text-sm font-bold text-[var(--brand-ink-strong)]" aria-live="polite">
                {filteredProfessors.length} professor
                {filteredProfessors.length === 1 ? "" : "s"}
              </p>
              {searchValue.trim() ? (
                <p className="mt-1 text-sm text-[var(--brand-ink-soft)]">
                  Matching “{searchValue.trim()}”
                </p>
              ) : null}
            </div>
          </div>

          {filteredProfessors.length > 0 ? (
            <div className="grid grid-cols-1 gap-px overflow-hidden border border-[var(--brand-line)] bg-[var(--brand-line)] sm:grid-cols-2 xl:grid-cols-3">
              {filteredProfessors.map((professor) => (
                <ProfessorCard key={professor.slug} professor={professor} />
              ))}
            </div>
          ) : (
            <div className="border border-dashed border-[var(--brand-line-strong)] bg-[var(--brand-surface-raised)] px-6 py-14 text-center">
              <h2 className="display-type text-3xl">No faculty found</h2>
              <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-[var(--brand-ink-soft)]">
                Try a broader research term or remove one of the active filters.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchValue("");
                  clearAllFilters();
                }}
                className="button-secondary mt-6"
              >
                Reset search
              </button>
            </div>
          )}
        </section>

        {showFilters ? (
          <>
            <button
              type="button"
              tabIndex={-1}
              aria-hidden="true"
              onClick={closeFilters}
              className="fixed inset-0 z-40 cursor-default bg-[rgba(11,21,40,0.32)] backdrop-blur-[2px]"
            />
            <div className="fixed inset-y-0 right-0 z-50 w-full max-w-md">
              <FilterPanel
                departments={departments}
                researchAreas={researchAreas}
                selectedDepartments={selectedDepartments}
                selectedResearchAreas={selectedResearchAreas}
                onlyPatents={onlyPatents}
                onToggleDepartment={(value) => toggleValue(value, setSelectedDepartments)}
                onToggleResearchArea={(value) => toggleValue(value, setSelectedResearchAreas)}
                onToggleOnlyPatents={() => setOnlyPatents((current) => !current)}
                onClearAll={clearAllFilters}
                onClose={closeFilters}
              />
            </div>
          </>
        ) : null}
      </main>
    </>
  );
}
