import { NextResponse } from "next/server";
import {
  isAssistantChatMessageArray,
  toAssistantProfileContext,
} from "@/data/assistant";
import { fetchProfilesForSite } from "@/lib/supabaseProfiles";
import {
  checkRateLimit,
  exceedsContentLength,
  hasSafeAssistantMessages,
} from "@/lib/requestProtection";
import { generateCatalogAssistantResult } from "../shared";

export async function POST(request: Request) {
  if (exceedsContentLength(request, 16_000)) {
    return NextResponse.json({ error: "Request is too large." }, { status: 413 });
  }

  const rateLimit = checkRateLimit(request, "catalog-assistant", 15, 10 * 60_000);
  if (!rateLimit.allowed) {
    return NextResponse.json(
      { error: "Too many searches. Please wait before trying again." },
      {
        status: 429,
        headers: { "Retry-After": String(rateLimit.retryAfterSeconds) },
      }
    );
  }

  try {
    const body = await request.json();
    const { messages } = body ?? {};

    if (
      !isAssistantChatMessageArray(messages) ||
      !hasSafeAssistantMessages(messages, {
        maxMessages: 6,
        maxTextLength: 600,
      })
    ) {
      return NextResponse.json(
        { error: "Invalid catalog assistant request." },
        { status: 400 }
      );
    }

    const { profiles } = await fetchProfilesForSite();

    const result = await generateCatalogAssistantResult({
      profiles: profiles.slice(0, 50).map(toAssistantProfileContext),
      messages,
    });

    return NextResponse.json(result);
  } catch (error) {
    console.error("Catalog assistant request failed", error);
    return NextResponse.json(
      { error: "Faculty search is unavailable right now. Please try again later." },
      { status: 500 }
    );
  }
}
