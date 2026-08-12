import type { Metadata } from "next";
import { getProfileBySlug } from "@/data/profiles";
import ProfessorDetailClient from "@/components/ProfessorDetailClient";

type ProfessorPageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({ params }: ProfessorPageProps): Promise<Metadata> {
  const { slug } = await params;
  const professor = getProfileBySlug(slug);

  if (!professor) {
    return { title: "Faculty profile" };
  }

  return {
    title: professor.name,
    description: professor.bio,
    openGraph: {
      title: `${professor.name} | 40Core`,
      description: professor.bio,
      images: professor.image ? [{ url: professor.image, alt: professor.name }] : undefined,
    },
  };
}

export default async function ProfessorPage({ params }: ProfessorPageProps) {
  const { slug } = await params;
  return (
    <ProfessorDetailClient
      slug={slug}
      initialProfessor={getProfileBySlug(slug) ?? null}
    />
  );
}
