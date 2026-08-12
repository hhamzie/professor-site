import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ProfessorListPageClient from "@/components/ProfessorListPageClient";
import {
  isProfileListSection,
  type ProfileListSection,
} from "@/data/profileListSections";
import { getProfileBySlug } from "@/data/profiles";

type ProfessorListPageProps = {
  params: Promise<{ section: string; slug: string }>;
};

export async function generateMetadata({
  params,
}: ProfessorListPageProps): Promise<Metadata> {
  const { section, slug } = await params;
  const professor = getProfileBySlug(slug);
  const titles: Record<string, string> = {
    grants: "Grant history",
    disclosures: "Disclosures",
    patents: "Patents",
  };

  return {
    title: professor ? `${titles[section] ?? "Profile details"} — ${professor.name}` : "Profile details",
  };
}

export default async function ProfessorListPage({
  params,
}: ProfessorListPageProps) {
  const { section, slug } = await params;

  if (!isProfileListSection(section)) {
    notFound();
  }

  return (
    <ProfessorListPageClient
      slug={slug}
      section={section as ProfileListSection}
      initialProfessor={getProfileBySlug(slug) ?? null}
    />
  );
}
