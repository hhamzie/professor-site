"use client";

import { ArrowLeft, ExternalLink, LoaderCircle } from "lucide-react";
import Link from "next/link";
import SiteHeader from "@/components/SiteHeader";
import {
  getProfileListSectionData,
  type ProfileListSection,
} from "@/data/profileListSections";
import { getProfilePresentation } from "@/data/profilePresentation";
import { type Profile } from "@/data/profiles";
import { useProfiles } from "@/hooks/useProfiles";

type ProfessorListPageClientProps = {
  initialProfessor: Profile | null;
  section: ProfileListSection;
  slug: string;
};

export default function ProfessorListPageClient({
  initialProfessor,
  section,
  slug,
}: ProfessorListPageClientProps) {
  const { profiles, isReady } = useProfiles();
  const professor =
    profiles.find((candidate) => candidate.slug === slug) ?? initialProfessor;

  if (!professor && !isReady) {
    return (
      <>
        <SiteHeader />
        <main
          id="main-content"
          tabIndex={-1}
          className="min-h-screen text-[var(--brand-ink)]"
        >
          <section className="mx-auto max-w-3xl px-6 py-20 sm:py-24">
            <div
              role="status"
              aria-live="polite"
              className="surface flex items-center gap-4 p-7"
            >
              <LoaderCircle
                aria-hidden="true"
                size={22}
                className="shrink-0 animate-spin text-[var(--brand-accent-strong)]"
              />
              <div>
                <p className="eyebrow">Faculty profile</p>
                <h1 className="display-type mt-2 text-3xl">
                  Preparing this list…
                </h1>
              </div>
            </div>
          </section>
        </main>
      </>
    );
  }

  if (!professor) {
    return (
      <>
        <SiteHeader />
        <main
          id="main-content"
          tabIndex={-1}
          className="min-h-screen text-[var(--brand-ink)]"
        >
          <section className="mx-auto max-w-3xl px-6 py-20 sm:py-24">
            <div className="surface p-7 sm:p-9">
              <p className="eyebrow">Faculty profile</p>
              <h1 className="display-type mt-3 text-3xl sm:text-4xl">
                This faculty profile is not available.
              </h1>
              <p className="mt-4 max-w-xl text-sm leading-6 text-[var(--brand-ink-soft)]">
                It may have been moved or removed from the directory.
              </p>
              <div className="mt-7">
                <Link
                  href="/professors"
                  className="button-primary"
                >
                  <ArrowLeft aria-hidden="true" size={17} />
                  Back to faculty
                </Link>
              </div>
            </div>
          </section>
        </main>
      </>
    );
  }

  const presentation = getProfilePresentation(professor);
  const { emptyText, items, links, title } = getProfileListSectionData(
    professor,
    section,
    presentation.detailLinks
  );

  return (
    <>
      <SiteHeader />
      <main
        id="main-content"
        tabIndex={-1}
        className="min-h-screen text-[var(--brand-ink)]"
      >
        <section className="mx-auto max-w-5xl px-6 py-12 sm:py-16">
          <nav aria-label="Breadcrumb" className="mb-8">
            <ol className="flex flex-wrap items-center gap-2 text-sm text-[var(--brand-ink-soft)]">
              <li>
                <Link
                  href={`/professors/${slug}`}
                  className="inline-flex items-center gap-2 font-bold text-[var(--brand-ink)] underline decoration-[var(--brand-line-strong)] underline-offset-4 transition hover:decoration-[var(--brand-accent)]"
                >
                  <ArrowLeft aria-hidden="true" size={16} />
                  {professor.name}
                </Link>
              </li>
              <li aria-hidden="true">/</li>
              <li aria-current="page">{title}</li>
            </ol>
          </nav>

          <article className="border-y border-[var(--brand-line-strong)] bg-[var(--brand-surface-raised)] px-5 py-8 sm:px-8 sm:py-10">
            <p className="eyebrow">
              {professor.name}
            </p>
            <h1 className="display-type mt-3 text-4xl sm:text-5xl">
              {title}
            </h1>

            {items.length === 0 ? (
              <p className="mt-8 border-y border-[var(--brand-line)] py-6 text-sm text-[var(--brand-ink-soft)]">
                {emptyText}
              </p>
            ) : (
              <ul className="mt-8 divide-y divide-[var(--brand-line)] border-y border-[var(--brand-line)]">
                {items.map((item) => {
                  const link = links?.[item];

                  return (
                    <li
                      key={item}
                      className="flex flex-col gap-4 py-5 text-sm leading-6 text-[var(--brand-ink)] sm:flex-row sm:items-start sm:justify-between"
                    >
                      <span className="min-w-0 flex-1">{item}</span>
                      {link ? (
                        <a
                          href={link.url}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex min-h-10 shrink-0 items-center gap-2 self-start border-b border-[var(--brand-line-strong)] text-xs font-bold text-[var(--brand-ink-strong)] no-underline transition hover:border-[var(--brand-accent)]"
                        >
                          {link.label ?? "Open source"}
                          <ExternalLink aria-hidden="true" size={15} />
                          <span className="sr-only"> (opens in a new tab)</span>
                        </a>
                      ) : null}
                    </li>
                  );
                })}
              </ul>
            )}
          </article>
        </section>
      </main>
    </>
  );
}
