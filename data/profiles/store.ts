import {
  DEFAULT_PROFILE_IMAGE,
  defineProfile,
  filterRetiredDemoProfiles,
  normalizePaperReference,
  profiles as defaultProfiles,
  type PaperReference,
  type Profile,
} from ".";

const PROFILE_STORAGE_KEY = "faculty-catalog.profiles.v1";
const PROFILE_STORAGE_EVENT = "faculty-catalog:profiles-updated";

function toText(value: unknown) {
  return typeof value === "string" ? value.trim() : "";
}

function toList(value: unknown) {
  return Array.isArray(value)
    ? value
        .map((item) => (typeof item === "string" ? item.trim() : ""))
        .filter(Boolean)
    : [];
}

function toPaperList(value: unknown) {
  return Array.isArray(value)
    ? value
        .map((item) => normalizePaperReference(item))
        .filter((item): item is PaperReference => item !== null)
    : [];
}

export function slugifyProfileName(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function createEmptyProfile() {
  return defineProfile({
    slug: "",
    name: "",
    title: "",
    department: "",
    bio: "",
    researchInterests: [],
    associations: [],
    grantHistory: [],
    industryPartners: [],
    disclosures: [],
    selectedPapers: [],
    patents: [],
    priorExperience: [],
    keywords: [],
  });
}

export function normalizeProfile(profile: Partial<Profile>): Profile {
  return defineProfile({
    slug: toText(profile.slug),
    name: toText(profile.name),
    title: toText(profile.title),
    department: toText(profile.department),
    image: toText(profile.image) || DEFAULT_PROFILE_IMAGE,
    bio: toText(profile.bio),
    researchInterests: toList(profile.researchInterests),
    associations: toList(profile.associations),
    grantHistory: toList(profile.grantHistory),
    industryPartners: toList(profile.industryPartners),
    disclosures: toList(profile.disclosures),
    selectedPapers: toPaperList(profile.selectedPapers),
    patents: toList(profile.patents),
    priorExperience: toList(profile.priorExperience),
    keywords: toList(profile.keywords),
  });
}

function dispatchProfilesUpdated() {
  if (typeof window === "undefined") {
    return;
  }

  window.dispatchEvent(new Event(PROFILE_STORAGE_EVENT));
}

export function loadProfilesFromBrowser() {
  if (typeof window === "undefined") {
    return defaultProfiles;
  }

  const rawProfiles = window.localStorage.getItem(PROFILE_STORAGE_KEY);

  if (!rawProfiles) {
    return defaultProfiles;
  }

  try {
    const parsedProfiles = JSON.parse(rawProfiles);

    if (!Array.isArray(parsedProfiles)) {
      return defaultProfiles;
    }

    return filterRetiredDemoProfiles(
      parsedProfiles
        .map((profile) => normalizeProfile(profile))
        .filter((profile) => profile.slug && profile.name)
    );
  } catch {
    return defaultProfiles;
  }
}

export function saveProfilesToBrowser(nextProfiles: Profile[]) {
  if (typeof window === "undefined") {
    return;
  }

  const normalizedProfiles = filterRetiredDemoProfiles(
    nextProfiles
      .map((profile) => normalizeProfile(profile))
      .filter((profile) => profile.slug && profile.name)
  );

  window.localStorage.setItem(
    PROFILE_STORAGE_KEY,
    JSON.stringify(normalizedProfiles)
  );

  dispatchProfilesUpdated();
}

export function resetProfilesInBrowser() {
  if (typeof window === "undefined") {
    return;
  }

  window.localStorage.removeItem(PROFILE_STORAGE_KEY);
  dispatchProfilesUpdated();
}

export function subscribeToProfileStore(onChange: () => void) {
  if (typeof window === "undefined") {
    return () => {};
  }

  function handleStorage(event: StorageEvent) {
    if (event.key === PROFILE_STORAGE_KEY) {
      onChange();
    }
  }

  function handleLocalUpdate() {
    onChange();
  }

  window.addEventListener("storage", handleStorage);
  window.addEventListener(PROFILE_STORAGE_EVENT, handleLocalUpdate);

  return () => {
    window.removeEventListener("storage", handleStorage);
    window.removeEventListener(PROFILE_STORAGE_EVENT, handleLocalUpdate);
  };
}

export function getDefaultProfileBySlug(slug: string) {
  return defaultProfiles.find((profile) => profile.slug === slug) ?? null;
}
