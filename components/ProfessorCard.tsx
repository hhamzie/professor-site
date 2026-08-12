import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import FavoriteButton from "@/components/FavoriteButton";
import { getProfileImageUrl, type Profile } from "@/data/profiles";

type ProfessorCardProps = {
  professor: Profile;
};

export default function ProfessorCard({ professor }: ProfessorCardProps) {
  const professorImage = getProfileImageUrl(professor.image);

  return (
    <article className="group relative overflow-hidden border border-[var(--brand-line)] bg-[var(--brand-surface-raised)] transition duration-200 hover:border-[var(--brand-line-strong)] hover:shadow-[var(--shadow-lifted)]">
      <div className="absolute right-3 top-3 z-10">
        <FavoriteButton slug={professor.slug} compact />
      </div>

      <Link href={`/professors/${professor.slug}`} className="block h-full">
        <div className="relative aspect-[5/4] overflow-hidden bg-[var(--brand-surface-muted)]">
          <Image
            src={professorImage}
            alt={professor.name}
            fill
            unoptimized={professorImage.startsWith("http")}
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            className="object-cover object-top transition duration-500 group-hover:scale-[1.025]"
          />
        </div>

        <div className="flex min-h-64 flex-col p-5">
          <p className="eyebrow line-clamp-1">{professor.department}</p>
          <h3 className="display-type mt-3 text-[1.65rem] leading-none">
            {professor.name}
          </h3>
          <p className="mt-2 text-sm font-medium text-[var(--brand-ink-soft)]">
            {professor.title}
          </p>

          <p className="mt-4 line-clamp-3 text-sm leading-6 text-[#454d59]">
            {professor.bio}
          </p>

          <div className="mt-auto flex items-end justify-between gap-4 pt-5">
            <div className="flex min-w-0 flex-wrap gap-1.5">
              {professor.researchInterests.slice(0, 2).map((item) => (
                <span
                  key={item}
                  className="border-l-2 border-[var(--brand-accent)] pl-2 text-xs leading-5 text-[var(--brand-ink-soft)]"
                >
                  {item}
                </span>
              ))}
            </div>
            <ArrowUpRight
              aria-hidden="true"
              className="h-4 w-4 shrink-0 text-[var(--brand-accent-strong)] transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
            />
          </div>
        </div>
      </Link>
    </article>
  );
}
