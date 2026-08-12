import {
  DEFAULT_PROFILE_IMAGE,
  defineProfile,
  filterRetiredDemoProfiles,
  isRetiredDemoProfileSlug,
  profiles as defaultProfiles,
  serializePaperReference,
  type Profile,
} from "@/data/profiles";

const PROFILE_COLUMNS = [
  "slug",
  "name",
  "title",
  "department",
  "image",
  "bio",
  "research_interests",
  "associations",
  "grant_history",
  "industry_partners",
  "disclosures",
  "selected_papers",
  "patents",
  "prior_experience",
  "keywords",
].join(",");

const DEFAULT_PROFILE_IMAGE_BUCKET = "faculty-profile-images";

type SupabaseProfileRow = {
  slug: string;
  name: string;
  title: string;
  department: string;
  image: string | null;
  bio: string;
  research_interests: string[] | null;
  associations: string[] | null;
  grant_history: string[] | null;
  industry_partners: string[] | null;
  disclosures: string[] | null;
  selected_papers: string[] | null;
  patents: string[] | null;
  prior_experience: string[] | null;
  keywords: string[] | null;
};

function getSupabaseConfig() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();

  if (!url || !serviceRoleKey) {
    return null;
  }

  return {
    url: url.replace(/\/+$/, ""),
    serviceRoleKey,
    imageBucket:
      process.env.SUPABASE_PROFILE_IMAGE_BUCKET?.trim() ||
      DEFAULT_PROFILE_IMAGE_BUCKET,
  };
}

export function isSupabaseConfigured() {
  return getSupabaseConfig() !== null;
}

export function getSupabaseImageBucket() {
  return getSupabaseConfig()?.imageBucket ?? DEFAULT_PROFILE_IMAGE_BUCKET;
}

async function readSupabaseError(response: Response) {
  const text = await response.text();

  try {
    const parsed = JSON.parse(text) as {
      message?: string;
      error?: string;
      msg?: string;
    };

    return parsed.message || parsed.error || parsed.msg || text;
  } catch {
    return text || "Supabase request failed.";
  }
}

async function supabaseFetch(
  path: string,
  init: RequestInit = {}
): Promise<Response> {
  const config = getSupabaseConfig();

  if (!config) {
    throw new Error(
      "Supabase is not configured yet. Add NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY to enable database-backed profiles."
    );
  }

  const response = await fetch(`${config.url}${path}`, {
    ...init,
    headers: {
      apikey: config.serviceRoleKey,
      Authorization: `Bearer ${config.serviceRoleKey}`,
      ...init.headers,
    },
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error(await readSupabaseError(response));
  }

  return response;
}

function toList(value: string[] | null | undefined) {
  return Array.isArray(value)
    ? value.map((item) => item.trim()).filter(Boolean)
    : [];
}

function toProfile(row: SupabaseProfileRow): Profile {
  return defineProfile({
    slug: row.slug,
    name: row.name,
    title: row.title,
    department: row.department,
    image: row.image || DEFAULT_PROFILE_IMAGE,
    bio: row.bio,
    researchInterests: toList(row.research_interests),
    associations: toList(row.associations),
    grantHistory: toList(row.grant_history),
    industryPartners: toList(row.industry_partners),
    disclosures: toList(row.disclosures),
    selectedPapers: toList(row.selected_papers),
    patents: toList(row.patents),
    priorExperience: toList(row.prior_experience),
    keywords: toList(row.keywords),
  });
}

function toRow(profile: Profile): SupabaseProfileRow {
  return {
    slug: profile.slug,
    name: profile.name,
    title: profile.title,
    department: profile.department,
    image: profile.image || DEFAULT_PROFILE_IMAGE,
    bio: profile.bio,
    research_interests: profile.researchInterests,
    associations: profile.associations,
    grant_history: profile.grantHistory,
    industry_partners: profile.industryPartners,
    disclosures: profile.disclosures,
    selected_papers: profile.selectedPapers.map((paper) =>
      serializePaperReference(paper)
    ),
    patents: profile.patents,
    prior_experience: profile.priorExperience,
    keywords: profile.keywords,
  };
}

async function fetchProfilesFromSupabaseRaw() {
  const response = await supabaseFetch(
    `/rest/v1/profiles?select=${PROFILE_COLUMNS}&order=name.asc`
  );
  const rows = (await response.json()) as SupabaseProfileRow[];

  return rows.map((row) => toProfile(row));
}

export async function fetchProfilesFromSupabase() {
  return filterRetiredDemoProfiles(await fetchProfilesFromSupabaseRaw());
}

export async function fetchProfilesForSite() {
  if (!isSupabaseConfigured()) {
    return {
      mode: "browser" as const,
      profiles: defaultProfiles,
    };
  }

  const profiles = await fetchProfilesFromSupabase();

  return {
    mode: "supabase" as const,
    profiles,
  };
}

async function deleteProfilesBySlug(slugs: string[]) {
  for (const slug of slugs) {
    await supabaseFetch(`/rest/v1/profiles?slug=eq.${encodeURIComponent(slug)}`, {
      method: "DELETE",
      headers: {
        Prefer: "return=minimal",
      },
    });
  }
}

export async function replaceProfilesInSupabase(nextProfiles: Profile[]) {
  const normalizedProfiles = filterRetiredDemoProfiles(
    nextProfiles
      .map((profile) =>
        defineProfile({
          ...profile,
          image: profile.image || DEFAULT_PROFILE_IMAGE,
        })
      )
      .filter((profile) => profile.slug && profile.name)
  );

  const currentProfiles = await fetchProfilesFromSupabaseRaw();
  const currentSlugs = new Set(currentProfiles.map((profile) => profile.slug));
  const nextSlugs = new Set(normalizedProfiles.map((profile) => profile.slug));
  const slugsToDelete = [...currentSlugs].filter(
    (slug) => !nextSlugs.has(slug) || isRetiredDemoProfileSlug(slug)
  );

  if (normalizedProfiles.length > 0) {
    await supabaseFetch("/rest/v1/profiles?on_conflict=slug", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Prefer: "resolution=merge-duplicates,return=representation",
      },
      body: JSON.stringify(normalizedProfiles.map((profile) => toRow(profile))),
    });
  }

  if (slugsToDelete.length > 0) {
    await deleteProfilesBySlug(slugsToDelete);
  }

  return fetchProfilesFromSupabase();
}

async function ensurePublicImageBucket() {
  const config = getSupabaseConfig();

  if (!config) {
    throw new Error("Supabase is not configured for file uploads.");
  }

  try {
    await supabaseFetch(`/storage/v1/bucket/${config.imageBucket}`);
  } catch {
    await supabaseFetch("/storage/v1/bucket", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        id: config.imageBucket,
        name: config.imageBucket,
        public: true,
      }),
    });
  }
}

function sanitizeFileName(value: string) {
  return value.toLowerCase().replace(/[^a-z0-9._-]+/g, "-");
}

export async function uploadProfileImageToSupabase(file: File) {
  const config = getSupabaseConfig();

  if (!config) {
    throw new Error("Supabase is not configured for file uploads.");
  }

  await ensurePublicImageBucket();

  const fileExtension = file.name.includes(".")
    ? file.name.slice(file.name.lastIndexOf("."))
    : "";
  const safeExtension = fileExtension.toLowerCase().replace(/[^a-z0-9.]/g, "");
  const safeBaseName = sanitizeFileName(
    file.name.replace(/\.[^.]+$/, "") || "profile-photo"
  );
  const objectPath = `profiles/${Date.now()}-${safeBaseName}${safeExtension}`;
  const encodedObjectPath = objectPath
    .split("/")
    .map((segment) => encodeURIComponent(segment))
    .join("/");

  await supabaseFetch(
    `/storage/v1/object/${config.imageBucket}/${encodedObjectPath}`,
    {
      method: "POST",
      headers: {
        "Content-Type": file.type || "application/octet-stream",
        "x-upsert": "true",
      },
      body: Buffer.from(await file.arrayBuffer()),
    }
  );

  return `${config.url}/storage/v1/object/public/${config.imageBucket}/${objectPath}`;
}
