import { NextResponse } from "next/server";
import {
  isSupabaseConfigured,
  uploadProfileImageToSupabase,
} from "@/lib/supabaseProfiles";
import { hasValidAdminSession } from "@/lib/adminAuth";
import { exceedsContentLength } from "@/lib/requestProtection";

const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024;
const ACCEPTED_IMAGE_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);

function hasMatchingImageSignature(fileType: string, bytes: Uint8Array) {
  if (fileType === "image/jpeg") {
    return bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  }

  if (fileType === "image/png") {
    return (
      bytes[0] === 0x89 &&
      bytes[1] === 0x50 &&
      bytes[2] === 0x4e &&
      bytes[3] === 0x47
    );
  }

  if (fileType === "image/webp") {
    return (
      String.fromCharCode(...bytes.slice(0, 4)) === "RIFF" &&
      String.fromCharCode(...bytes.slice(8, 12)) === "WEBP"
    );
  }

  return false;
}

export async function POST(request: Request) {
  try {
    if (!hasValidAdminSession(request)) {
      return NextResponse.json(
        { error: "Administrator sign-in is required." },
        { status: 401 }
      );
    }

    if (exceedsContentLength(request, MAX_IMAGE_SIZE_BYTES + 128_000)) {
      return NextResponse.json(
        { error: "Profile images must be 5 MB or smaller." },
        { status: 413 }
      );
    }

    if (!isSupabaseConfigured()) {
      return NextResponse.json(
        {
          error:
            "Supabase is not configured yet. Add NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY before uploading profile photos.",
        },
        { status: 400 }
      );
    }

    const formData = await request.formData();
    const file = formData.get("file");

    if (!(file instanceof File)) {
      return NextResponse.json(
        { error: "Upload a valid image file." },
        { status: 400 }
      );
    }

    if (!ACCEPTED_IMAGE_TYPES.has(file.type)) {
      return NextResponse.json(
        { error: "Upload a JPEG, PNG, or WebP image." },
        { status: 400 }
      );
    }

    if (file.size > MAX_IMAGE_SIZE_BYTES) {
      return NextResponse.json(
        { error: "Profile images must be 5 MB or smaller." },
        { status: 400 }
      );
    }


    const signatureBytes = new Uint8Array(await file.slice(0, 16).arrayBuffer());
    if (!hasMatchingImageSignature(file.type, signatureBytes)) {
      return NextResponse.json(
        { error: "The uploaded file does not match its image type." },
        { status: 400 }
      );
    }

    const url = await uploadProfileImageToSupabase(file);

    return NextResponse.json({ url });
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Unable to upload the profile photo.",
      },
      { status: 500 }
    );
  }
}
