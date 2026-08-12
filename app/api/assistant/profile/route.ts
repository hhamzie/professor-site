import { NextResponse } from "next/server";
import {
  isAssistantChatMessageArray,
  isAssistantProfileContext,
  toAssistantProfileContext,
} from "@/data/assistant";
import { fetchProfilesForSite } from "@/lib/supabaseProfiles";
import {
  checkRateLimit,
  exceedsContentLength,
  hasSafeAssistantMessages,
} from "@/lib/requestProtection";
import { generateProfessorAssistantReply } from "../shared";

export async function POST(request: Request) {
  if (exceedsContentLength(request, 32_000)) {
    return NextResponse.json({ error: "Request is too large." }, { status: 413 });
  }

  const rateLimit = checkRateLimit(request, "profile-assistant", 20, 10 * 60_000);
  if (!rateLimit.allowed) {
    return NextResponse.json(
      { error: "Too many questions. Please wait before trying again." },
      {
        status: 429,
        headers: { "Retry-After": String(rateLimit.retryAfterSeconds) },
      }
    );
  }

  try {
    const body = await request.json();
    const { professor, messages } = body ?? {};

    if (
      !isAssistantProfileContext(professor) ||
      !isAssistantChatMessageArray(messages) ||
      !hasSafeAssistantMessages(messages, {
        maxMessages: 12,
        maxTextLength: 1_200,
      })
    ) {
      return NextResponse.json(
        { error: "Invalid professor assistant request." },
        { status: 400 }
      );
    }

    const { profiles } = await fetchProfilesForSite();
    const canonicalProfessor = profiles.find(
      (candidate) => candidate.slug === professor.slug
    );

    if (!canonicalProfessor) {
      return NextResponse.json(
        { error: "This faculty profile is not available." },
        { status: 404 }
      );
    }

    const reply = await generateProfessorAssistantReply({
      professor: toAssistantProfileContext(canonicalProfessor),
      messages,
    });

    return NextResponse.json({ reply });
  } catch (error) {
    console.error("Profile assistant request failed", error);
    return NextResponse.json(
      { error: "Profile search is unavailable right now. Please try again later." },
      { status: 500 }
    );
  }
}
