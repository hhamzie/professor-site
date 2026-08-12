export const DEFAULT_PROFILE_IMAGE = "/images/professors/placeholder.svg";

export type PaperReference = {
  title: string;
  url?: string;
};

export type PaperReferenceInput = string | PaperReference;

export type Profile = {
  slug: string;
  name: string;
  title: string;
  department: string;
  image: string;
  bio: string;
  researchInterests: string[];
  associations: string[];
  grantHistory: string[];
  industryPartners: string[];
  disclosures: string[];
  selectedPapers: PaperReference[];
  patents: string[];
  priorExperience: string[];
  keywords: string[];
};

export type ProfileInput = Omit<Profile, "image" | "selectedPapers"> & {
  image?: string;
  selectedPapers: PaperReferenceInput[];
};

export function normalizePaperReference(
  value: unknown
): PaperReference | null {
  if (typeof value === "string") {
    const trimmedValue = value.trim();

    if (!trimmedValue) {
      return null;
    }

    if (trimmedValue.startsWith("{")) {
      try {
        return normalizePaperReference(JSON.parse(trimmedValue));
      } catch {
        return {
          title: trimmedValue,
        };
      }
    }

    const dividerIndex = trimmedValue.indexOf("|");

    if (dividerIndex !== -1) {
      const title = trimmedValue.slice(0, dividerIndex).trim();
      const url = trimmedValue.slice(dividerIndex + 1).trim();

      if (!title) {
        return null;
      }

      return url
        ? {
            title,
            url,
          }
        : {
            title,
          };
    }

    return {
      title: trimmedValue,
    };
  }

  if (typeof value !== "object" || value === null) {
    return null;
  }

  const paper = value as {
    title?: unknown;
    url?: unknown;
  };
  const title =
    typeof paper.title === "string" ? paper.title.trim() : "";
  const url = typeof paper.url === "string" ? paper.url.trim() : "";

  if (!title) {
    return null;
  }

  return url
    ? {
        title,
        url,
      }
    : {
        title,
      };
}

export function paperReferenceToText(paper: PaperReference) {
  return paper.url ? `${paper.title} | ${paper.url}` : paper.title;
}

export function paperReferenceToSearchText(paper: PaperReference) {
  return paper.url ? `${paper.title} ${paper.url}` : paper.title;
}

export function getProfileImageUrl(image: string) {
  const trimmedImage = image.trim();

  if (!trimmedImage) {
    return DEFAULT_PROFILE_IMAGE;
  }

  if (!trimmedImage.includes("/sites/default/files/styles/")) {
    return trimmedImage;
  }

  return trimmedImage
    .replace(
      /\/sites\/default\/files\/styles\/[^/]+\/public\//,
      "/sites/default/files/"
    )
    .replace(/\?itok=[^&]+(?:&.*)?$/, "");
}

export function serializePaperReference(paper: PaperReference) {
  return JSON.stringify(
    paper.url
      ? {
          title: paper.title,
          url: paper.url,
        }
      : {
          title: paper.title,
        }
  );
}

export function defineProfile(profile: ProfileInput): Profile {
  return {
    ...profile,
    image: profile.image ?? DEFAULT_PROFILE_IMAGE,
    selectedPapers: profile.selectedPapers
      .map((paper) => normalizePaperReference(paper))
      .filter((paper): paper is PaperReference => paper !== null),
  };
}
