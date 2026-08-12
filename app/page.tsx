"use client";

import { ArrowRight, Building2, Search } from "lucide-react";
import Link from "next/link";
import ProfessorCard from "@/components/ProfessorCard";
import SiteHeader from "@/components/SiteHeader";
import { useProfiles } from "@/hooks/useProfiles";

const FEATURED_PROFESSOR_SLUGS = [
  "christopher-goyne",
  "jonathan-l-goodall",
  "prasanna-balachandran",
] as const;

export default function HomePage() {
  const { profiles } = useProfiles();
  const featured = FEATURED_PROFESSOR_SLUGS.flatMap((slug) => {
    const professor = profiles.find((profile) => profile.slug === slug);
    return professor ? [professor] : [];
  });
  const departmentCount = new Set(
    profiles.map((profile) => profile.department).filter(Boolean)
  ).size;

  return (
    <>
      <SiteHeader />
      <main
        id="main-content"
        tabIndex={-1}
        className="min-h-screen text-[var(--brand-ink)]"
      >
        <section
          aria-labelledby="discovery-heading"
          className="border-b border-[var(--brand-line)] bg-[var(--brand-surface-raised)]"
        >
          <div className="site-container grid lg:grid-cols-[minmax(0,1.6fr)_minmax(18rem,0.72fr)]">
            <div className="py-14 pr-0 sm:py-20 lg:py-24 lg:pr-16">
              <p className="eyebrow">University of Virginia engineering</p>
              <h1
                id="discovery-heading"
                className="display-type mt-5 max-w-4xl text-5xl leading-[0.98] sm:text-6xl lg:text-7xl"
              >
                Find the people behind the research.
              </h1>
              <p className="mt-7 max-w-2xl text-base leading-7 text-[var(--brand-ink-soft)] sm:text-lg sm:leading-8">
                Search faculty profiles by topic, method, publication, grant,
                patent, or industry connection. Start broad, then follow the
                evidence to the right researcher.
              </p>

              <Link
                href="/professors"
                className="group mt-10 flex max-w-2xl items-center gap-4 border-y border-[var(--brand-line-strong)] py-5 text-left no-underline transition-colors hover:border-[var(--brand-accent)]"
              >
                <span className="flex h-11 w-11 shrink-0 items-center justify-center bg-[var(--brand-ink-strong)] text-white">
                  <Search aria-hidden="true" size={20} strokeWidth={1.9} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-bold text-[var(--brand-ink-strong)]">
                    Search the faculty directory
                  </span>
                  <span className="mt-1 block text-sm leading-6 text-[var(--brand-ink-soft)]">
                    Try a professor&apos;s name, “flood resilience,” “hypersonics,”
                    or “materials informatics.”
                  </span>
                </span>
                <ArrowRight
                  aria-hidden="true"
                  size={20}
                  className="shrink-0 text-[var(--brand-accent-strong)] transition-transform group-hover:translate-x-1"
                />
              </Link>
            </div>

            <aside className="border-t border-[var(--brand-line)] py-10 lg:border-l lg:border-t-0 lg:py-24 lg:pl-10">
              <div className="flex items-center gap-3 text-[var(--brand-accent-strong)]">
                <Building2 aria-hidden="true" size={19} strokeWidth={1.8} />
                <p className="eyebrow">Catalog at a glance</p>
              </div>

              <dl className="mt-7 border-t border-[var(--brand-line-strong)]">
                <div className="flex items-baseline justify-between gap-5 border-b border-[var(--brand-line)] py-5">
                  <dt className="text-sm text-[var(--brand-ink-soft)]">
                    Faculty profiles
                  </dt>
                  <dd className="display-type text-3xl text-[var(--brand-ink-strong)]">
                    {profiles.length}
                  </dd>
                </div>
                <div className="flex items-baseline justify-between gap-5 border-b border-[var(--brand-line)] py-5">
                  <dt className="text-sm text-[var(--brand-ink-soft)]">
                    Departments represented
                  </dt>
                  <dd className="display-type text-3xl text-[var(--brand-ink-strong)]">
                    {departmentCount}
                  </dd>
                </div>
              </dl>

              <p className="mt-6 text-sm leading-6 text-[var(--brand-ink-soft)]">
                Profiles bring together research interests, selected papers,
                funding history, partnerships, and intellectual property.
              </p>
            </aside>
          </div>
        </section>

        <section
          id="featured"
          aria-labelledby="featured-heading"
          className="site-container py-14 sm:py-20"
        >
          <div className="mb-9 flex flex-col gap-6 border-b border-[var(--brand-line-strong)] pb-7 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-2xl">
              <p className="eyebrow">Selected profiles</p>
              <h2
                id="featured-heading"
                className="display-type mt-3 text-4xl sm:text-5xl"
              >
                Three fields, three ways into the catalog.
              </h2>
              <p className="mt-4 text-sm leading-6 text-[var(--brand-ink-soft)] sm:text-base">
                Begin with aerospace systems, resilient water infrastructure, or
                data-guided materials discovery.
              </p>
            </div>
            <Link
              href="/professors"
              className="button-secondary shrink-0 self-start sm:self-auto"
            >
              Browse all faculty
              <ArrowRight aria-hidden="true" size={17} />
            </Link>
          </div>

          {featured.length > 0 ? (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {featured.map((professor) => (
                <ProfessorCard key={professor.slug} professor={professor} />
              ))}
            </div>
          ) : (
            <div className="border-y border-[var(--brand-line-strong)] py-10 text-[var(--brand-ink-soft)]">
              Selected profiles are not available right now. The full faculty
              directory may still have profiles to explore.
            </div>
          )}
        </section>
      </main>
    </>
  );
}
