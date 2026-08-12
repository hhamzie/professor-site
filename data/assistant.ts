import { paperReferenceToText, type Profile } from "@/data/profiles";

export type AssistantChatMessage = {
  role: "user" | "assistant";
  text: string;
};

export type AssistantProfileContext = Omit<Profile, "image" | "selectedPapers"> & {
  selectedPapers: string[];
};

export type CatalogAssistantAction = "none" | "open_profile" | "focus_results";

export type CatalogAssistantRecommendation = {
  slug: string;
  name: string;
  reason: string;
};

export type CatalogAssistantResult = {
  reply: string;
  action: CatalogAssistantAction;
  openProfileSlug: string | null;
  focusSlugs: string[];
  recommendations: CatalogAssistantRecommendation[];
};

export function toAssistantProfileContext(
  profile: Profile
): AssistantProfileContext {
  return {
    slug: profile.slug,
    name: profile.name,
    title: profile.title,
    department: profile.department,
    bio: profile.bio,
    researchInterests: profile.researchInterests,
    associations: profile.associations,
    grantHistory: profile.grantHistory,
    industryPartners: profile.industryPartners,
    disclosures: profile.disclosures,
    selectedPapers: profile.selectedPapers.map((paper) =>
      paperReferenceToText(paper)
    ),
    patents: profile.patents,
    priorExperience: profile.priorExperience,
    keywords: profile.keywords,
  };
}

export function isAssistantChatMessageArray(
  value: unknown
): value is AssistantChatMessage[] {
  return (
    Array.isArray(value) &&
    value.every(
      (item) =>
        typeof item === "object" &&
        item !== null &&
        (item as AssistantChatMessage).role !== undefined &&
        ((item as AssistantChatMessage).role === "user" ||
          (item as AssistantChatMessage).role === "assistant") &&
        typeof (item as AssistantChatMessage).text === "string"
    )
  );
}

export function isAssistantProfileContext(
  value: unknown
): value is AssistantProfileContext {
  if (typeof value !== "object" || value === null) {
    return false;
  }

  const profile = value as AssistantProfileContext;

  return (
    typeof profile.slug === "string" &&
    typeof profile.name === "string" &&
    typeof profile.title === "string" &&
    typeof profile.department === "string" &&
    typeof profile.bio === "string" &&
    Array.isArray(profile.researchInterests) &&
    Array.isArray(profile.associations) &&
    Array.isArray(profile.grantHistory) &&
    Array.isArray(profile.industryPartners) &&
    Array.isArray(profile.disclosures) &&
    Array.isArray(profile.selectedPapers) &&
    profile.selectedPapers.every((paper) => typeof paper === "string") &&
    Array.isArray(profile.patents) &&
    Array.isArray(profile.priorExperience) &&
    Array.isArray(profile.keywords)
  );
}
