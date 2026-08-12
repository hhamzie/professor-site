import { NextResponse } from "next/server";
import type { Profile } from "@/data/profiles";
import { normalizeProfile } from "@/data/profiles/store";
import {
  fetchProfilesForSite,
  isSupabaseConfigured,
  replaceProfilesInSupabase,
} from "@/lib/supabaseProfiles";
import { hasValidAdminSession } from "@/lib/adminAuth";
import { exceedsContentLength } from "@/lib/requestProtection";

function isProfileArray(value: unknown): value is Partial<Profile>[] {
  return (
    Array.isArray(value) &&
    value.every((item) => typeof item === "object" && item !== null)
  );
}

export async function GET() {
  try {
    const result = await fetchProfilesForSite();
    return NextResponse.json(result);
  } catch (error) {
    console.error("Faculty profile read failed", error);
    return NextResponse.json(
      { error: "Unable to load the shared faculty catalog." },
      { status: 500 }
    );
  }
}

export async function PUT(request: Request) {
  try {
    if (!hasValidAdminSession(request)) {
      return NextResponse.json(
        { error: "Administrator sign-in is required." },
        { status: 401 }
      );
    }

    if (exceedsContentLength(request, 2_000_000)) {
      return NextResponse.json(
        { error: "Profile payload is too large." },
        { status: 413 }
      );
    }

    if (!isSupabaseConfigured()) {
      return NextResponse.json(
        {
          error:
            "Supabase is not configured yet. Add NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY before saving profiles to the database.",
        },
        { status: 400 }
      );
    }

    const body = await request.json();
    const { profiles } = body ?? {};

    if (!isProfileArray(profiles) || profiles.length > 250) {
      return NextResponse.json(
        { error: "Invalid profile payload." },
        { status: 400 }
      );
    }

    const nextProfiles = profiles
      .map((profile) => normalizeProfile(profile))
      .filter((profile) => profile.slug && profile.name);

    const uniqueSlugs = new Set(nextProfiles.map((profile) => profile.slug));
    const hasInvalidProfile = nextProfiles.some(
      (profile) =>
        profile.slug.length > 100 ||
        profile.name.length > 160 ||
        profile.bio.length > 8_000 ||
        profile.researchInterests.length > 100 ||
        profile.selectedPapers.length > 250
    );

    if (
      nextProfiles.length !== profiles.length ||
      uniqueSlugs.size !== nextProfiles.length ||
      hasInvalidProfile
    ) {
      return NextResponse.json(
        { error: "One or more faculty profiles are invalid." },
        { status: 400 }
      );
    }

    const savedProfiles = await replaceProfilesInSupabase(nextProfiles);

    return NextResponse.json({
      mode: "supabase" as const,
      profiles: savedProfiles,
    });
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Unable to save faculty profiles.",
      },
      { status: 500 }
    );
  }
}
