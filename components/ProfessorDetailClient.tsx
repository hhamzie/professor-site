"use client";

import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowLeft, ArrowUpRight, ExternalLink, Play } from "lucide-react";
import FavoriteButton from "@/components/FavoriteButton";
import ProfessorBot from "@/components/ProfessorBot";
import ReachOutProfessor from "@/components/ReachOutProfessor";
import SiteHeader from "@/components/SiteHeader";
import {
  getProfileListViewAllHref,
  PROFILE_LIST_PREVIEW_LIMIT,
} from "@/data/profileListSections";
import {
  getProfilePresentation,
  type ProfileDetailLink,
} from "@/data/profilePresentation";
import { getProfileImageUrl, type Profile } from "@/data/profiles";
import { useProfiles } from "@/hooks/useProfiles";

type ProfessorDetailClientProps = {
  initialProfessor: Profile | null;
  slug: string;
};

function ProfileSection({
  title,
  eyebrow,
  children,
}: {
  title: string;
  eyebrow?: string;
  children: ReactNode;
}) {
  return (
    <section className="border-t border-[var(--brand-line-strong)] py-9 first:border-t-0 first:pt-0">
      {eyebrow ? <p className="eyebrow">{eyebrow}</p> : null}
      <h2 className="display-type mt-1 text-3xl sm:text-4xl">{title}</h2>
      <div className="mt-6">{children}</div>
    </section>
  );
}

function ProfileList({
  items,
  links,
  previewLimit,
  viewAllHref,
}: {
  items: string[];
  links?: Record<string, ProfileDetailLink>;
  previewLimit?: number;
  viewAllHref?: string;
}) {
  const visibleItems =
    typeof previewLimit === "number" ? items.slice(0, previewLimit) : items;
  const shouldShowViewAll = visibleItems.length < items.length && viewAllHref;

  return (
    <>
      <ul className="divide-y divide-[var(--brand-line)] border-y border-[var(--brand-line)]">
        {visibleItems.map((item) => {
          const link = links?.[item];

          return (
            <li key={item} className="flex gap-4 py-4 text-sm leading-6 text-[#454d59]">
              <span
                aria-hidden="true"
                className="mt-2.5 h-1.5 w-1.5 shrink-0 bg-[var(--brand-accent)]"
              />
              <span className="min-w-0 flex-1">{item}</span>
              {link ? (
                <a
                  href={link.url}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={`${link.label ?? "Open source"} in a new tab`}
                  className="button-quiet h-9 min-h-9 shrink-0 px-2 text-xs"
                >
                  {link.label ?? "Source"}
                  <ArrowUpRight aria-hidden="true" className="h-3.5 w-3.5" />
                </a>
              ) : null}
            </li>
          );
        })}
      </ul>

      {shouldShowViewAll ? (
        <Link href={viewAllHref} className="button-secondary mt-5">
          View all {items.length}
          <ArrowUpRight aria-hidden="true" className="h-4 w-4" />
        </Link>
      ) : null}
    </>
  );
}

function ProfileState({
  title,
  description,
}: {
  title: string;
  description?: string;
}) {
  return (
    <>
      <SiteHeader />
      <main id="main-content" className="site-container min-h-[70vh] py-20">
        <div className="mx-auto max-w-2xl border-t-4 border-[var(--brand-accent)] bg-[var(--brand-surface-raised)] p-8 shadow-[var(--shadow-soft)]">
          <h1 className="display-type text-4xl">{title}</h1>
          {description ? (
            <p className="mt-4 leading-7 text-[var(--brand-ink-soft)]">{description}</p>
          ) : null}
          <Link href="/professors" className="button-primary mt-7">
            <ArrowLeft aria-hidden="true" className="h-4 w-4" />
            Return to the directory
          </Link>
        </div>
      </main>
    </>
  );
}

export default function ProfessorDetailClient({
  initialProfessor,
  slug,
}: ProfessorDetailClientProps) {
  const { profiles, isReady } = useProfiles();
  const professor =
    profiles.find((candidate) => candidate.slug === slug) ?? initialProfessor;

  if (!professor && !isReady) {
    return <ProfileState title="Loading faculty profile…" />;
  }

  if (!professor) {
    return (
      <ProfileState
        title="Faculty profile not found"
        description="This profile may have moved or may no longer be part of the directory."
      />
    );
  }

  const professorImage = getProfileImageUrl(professor.image);
  const presentation = getProfilePresentation(professor);
  const videoEmbedUrl = presentation.video.isPlaceholder
    ? null
    : `https://www.youtube-nocookie.com/embed/${presentation.video.youtubeId}?rel=0`;
  const hasIntellectualProperty =
    professor.disclosures.length > 0 || professor.patents.length > 0;

  return (
    <>
      <SiteHeader />
      <main id="main-content" className="min-h-screen">
        <section className="border-b border-[var(--brand-line)] bg-[var(--brand-surface-raised)]">
          <div className="site-container py-6 sm:py-10">
            <Link href="/professors" className="button-quiet -ml-3 mb-6">
              <ArrowLeft aria-hidden="true" className="h-4 w-4" />
              Faculty directory
            </Link>

            <div className="grid overflow-hidden border border-[var(--brand-line)] bg-white lg:grid-cols-[21rem_minmax(0,1fr)]">
              <div className="relative min-h-80 bg-[var(--brand-surface-muted)] lg:min-h-[27rem]">
                <Image
                  src={professorImage}
                  alt={professor.name}
                  fill
                  priority
                  unoptimized={professorImage.startsWith("http")}
                  sizes="(max-width: 1024px) 100vw, 336px"
                  className="object-cover object-top"
                />
              </div>
              <div className="flex flex-col justify-center p-6 sm:p-10 lg:p-12">
                <p className="eyebrow">{professor.department}</p>
                <h1 className="display-type mt-3 text-5xl leading-[0.95] sm:text-6xl lg:text-7xl">
                  {professor.name}
                </h1>
                <p className="mt-4 text-base font-semibold text-[var(--brand-ink-soft)]">
                  {professor.title}
                </p>
                <p className="mt-7 max-w-3xl text-base leading-7 text-[#454d59] sm:text-lg sm:leading-8">
                  {professor.bio}
                </p>
                <div className="mt-7">
                  <FavoriteButton slug={professor.slug} />
                </div>
              </div>
            </div>
          </div>
        </section>

        <div className="site-container grid gap-12 py-10 lg:grid-cols-[minmax(0,1fr)_21rem] lg:items-start lg:py-16">
          <div className="min-w-0">
            <ProfileSection title="Research focus" eyebrow="At a glance">
              <div className="grid gap-8 md:grid-cols-[minmax(0,1fr)_15rem]">
                <div className="space-y-7">
                  {presentation.sections.map((section) => (
                    <div key={section.title}>
                      <h3 className="text-sm font-bold text-[var(--brand-ink-strong)]">
                        {section.title}
                      </h3>
                      <ul className="mt-3 space-y-3">
                        {section.items.map((item) => (
                          <li
                            key={`${section.title}-${item}`}
                            className="flex gap-3 text-sm leading-6 text-[#454d59]"
                          >
                            <span
                              aria-hidden="true"
                              className="mt-2.5 h-1.5 w-1.5 shrink-0 bg-[var(--brand-accent)]"
                            />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>

                <div>
                  <h3 className="text-sm font-bold text-[var(--brand-ink-strong)]">
                    Areas of expertise
                  </h3>
                  <ul className="mt-3 divide-y divide-[var(--brand-line)] border-y border-[var(--brand-line)]">
                    {professor.researchInterests.map((interest) => (
                      <li key={interest} className="py-2.5 text-sm text-[var(--brand-ink-soft)]">
                        {interest}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </ProfileSection>

            {professor.selectedPapers.length > 0 ? (
              <ProfileSection title="Selected publications" eyebrow="Recent scholarship">
                <ol className="divide-y divide-[var(--brand-line)] border-y border-[var(--brand-line)]">
                  {professor.selectedPapers.map((paper, index) => (
                    <li
                      key={`${paper.title}-${paper.url ?? "text"}`}
                      className="grid gap-3 py-5 sm:grid-cols-[2rem_minmax(0,1fr)_auto] sm:items-start"
                    >
                      <span className="font-mono text-xs text-[var(--brand-accent-strong)]">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      <span className="text-sm font-medium leading-6 text-[var(--brand-ink-strong)]">
                        {paper.title}
                      </span>
                      {paper.url ? (
                        <a
                          href={paper.url}
                          target="_blank"
                          rel="noreferrer"
                          aria-label="Open publication in a new tab"
                          className="button-quiet h-9 min-h-9 justify-self-start px-2 text-xs sm:justify-self-end"
                        >
                          Open
                          <ExternalLink aria-hidden="true" className="h-3.5 w-3.5" />
                        </a>
                      ) : null}
                    </li>
                  ))}
                </ol>
              </ProfileSection>
            ) : null}

            {professor.grantHistory.length > 0 ? (
              <ProfileSection title="Funded work" eyebrow="Grants">
                <ProfileList
                  items={professor.grantHistory}
                  links={presentation.detailLinks.grantHistory}
                  previewLimit={PROFILE_LIST_PREVIEW_LIMIT}
                  viewAllHref={getProfileListViewAllHref(slug, "grants")}
                />
              </ProfileSection>
            ) : null}

            {professor.associations.length > 0 || professor.industryPartners.length > 0 ? (
              <ProfileSection title="Collaborations" eyebrow="Networks and partners">
                <div className="grid gap-8 md:grid-cols-2">
                  {professor.associations.length > 0 ? (
                    <div>
                      <h3 className="text-sm font-bold">Associations</h3>
                      <div className="mt-3">
                        <ProfileList
                          items={professor.associations}
                          links={presentation.detailLinks.associations}
                        />
                      </div>
                    </div>
                  ) : null}
                  {professor.industryPartners.length > 0 ? (
                    <div>
                      <h3 className="text-sm font-bold">Industry partners</h3>
                      <div className="mt-3">
                        <ProfileList
                          items={professor.industryPartners}
                          links={presentation.detailLinks.industryPartners}
                        />
                      </div>
                    </div>
                  ) : null}
                </div>
              </ProfileSection>
            ) : null}

            {hasIntellectualProperty ? (
              <ProfileSection title="Intellectual property" eyebrow="Patents and disclosures">
                <div className="grid gap-8 md:grid-cols-2">
                  {professor.disclosures.length > 0 ? (
                    <div>
                      <h3 className="text-sm font-bold">Disclosures</h3>
                      <div className="mt-3">
                        <ProfileList
                          items={professor.disclosures}
                          previewLimit={PROFILE_LIST_PREVIEW_LIMIT}
                          viewAllHref={getProfileListViewAllHref(slug, "disclosures")}
                        />
                      </div>
                    </div>
                  ) : null}
                  {professor.patents.length > 0 ? (
                    <div>
                      <h3 className="text-sm font-bold">Patents</h3>
                      <div className="mt-3">
                        <ProfileList
                          items={professor.patents}
                          links={presentation.detailLinks.patents}
                          previewLimit={PROFILE_LIST_PREVIEW_LIMIT}
                          viewAllHref={getProfileListViewAllHref(slug, "patents")}
                        />
                      </div>
                    </div>
                  ) : null}
                </div>
              </ProfileSection>
            ) : null}

            {videoEmbedUrl ? (
              <ProfileSection title={presentation.video.title} eyebrow="Watch">
                <div className="overflow-hidden bg-[var(--brand-ink-strong)] shadow-[var(--shadow-soft)]">
                  <div className="aspect-video">
                    <iframe
                      src={videoEmbedUrl}
                      title={presentation.video.title}
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                      allowFullScreen
                      className="h-full w-full"
                    />
                  </div>
                </div>
                <p className="mt-4 flex gap-2 text-sm leading-6 text-[var(--brand-ink-soft)]">
                  <Play aria-hidden="true" className="mt-1 h-4 w-4 shrink-0" />
                  {presentation.video.description}
                </p>
              </ProfileSection>
            ) : null}
          </div>

          <aside className="space-y-5 lg:sticky lg:top-6" aria-label="Profile tools">
            <ReachOutProfessor professor={professor} />
            <ProfessorBot professor={professor} />
          </aside>
        </div>
      </main>
    </>
  );
}
