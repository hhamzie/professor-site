import type { Profile } from "@/data/profiles";
import type {
  ProfileDetailLink,
  ProfileDetailLinks,
} from "@/data/profilePresentation";

export const PROFILE_LIST_PREVIEW_LIMIT = 3;

export type ProfileListSection = "grants" | "disclosures" | "patents";

type ProfileListSectionConfig = {
  title: string;
  emptyText: string;
  getItems: (profile: Profile) => string[];
  getLinks: (
    detailLinks: ProfileDetailLinks
  ) => Record<string, ProfileDetailLink> | undefined;
};

const profileListSectionConfig: Record<
  ProfileListSection,
  ProfileListSectionConfig
> = {
  grants: {
    title: "Grant History",
    emptyText: "No grant history listed yet.",
    getItems: (profile) => profile.grantHistory,
    getLinks: (detailLinks) => detailLinks.grantHistory,
  },
  disclosures: {
    title: "Disclosures",
    emptyText: "No disclosures listed yet.",
    getItems: (profile) => profile.disclosures,
    getLinks: () => undefined,
  },
  patents: {
    title: "Patents",
    emptyText: "No patents listed yet.",
    getItems: (profile) => profile.patents,
    getLinks: (detailLinks) => detailLinks.patents,
  },
};

export function isProfileListSection(value: string): value is ProfileListSection {
  return value in profileListSectionConfig;
}

export function getProfileListSectionData(
  profile: Profile,
  section: ProfileListSection,
  detailLinks: ProfileDetailLinks
) {
  const config = profileListSectionConfig[section];

  return {
    title: config.title,
    emptyText: config.emptyText,
    items: config.getItems(profile),
    links: config.getLinks(detailLinks),
  };
}

export function getProfileListViewAllHref(
  slug: string,
  section: ProfileListSection
) {
  return `/professors/${slug}/lists/${section}`;
}
