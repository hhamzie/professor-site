import { NextResponse } from "next/server";
import { fetchProfilesForSite } from "@/lib/supabaseProfiles";
import {
  checkRateLimit,
  exceedsContentLength,
} from "@/lib/requestProtection";

const RESEND_API_URL = "https://api.resend.com/emails";

type ContactProfessorRequest = {
  slug?: unknown;
  name?: unknown;
  email?: unknown;
  subject?: unknown;
  message?: unknown;
};

function getText(value: unknown) {
  return typeof value === "string" ? value.trim() : "";
}

function getContactConfig() {
  const resendApiKey = process.env.RESEND_API_KEY?.trim();
  const fromEmail = process.env.REACH_OUT_FROM_EMAIL?.trim();
  const fallbackToEmail = process.env.REACH_OUT_FALLBACK_TO_EMAIL?.trim() ?? "";
  const recipientsJson = process.env.PROFESSOR_CONTACT_EMAILS_JSON?.trim() ?? "{}";

  let recipientMap: Record<string, string> = {};

  try {
    const parsed = JSON.parse(recipientsJson) as Record<string, unknown>;
    recipientMap = Object.fromEntries(
      Object.entries(parsed).filter(
        (entry): entry is [string, string] => typeof entry[1] === "string"
      )
    );
  } catch {
    throw new Error(
      "PROFESSOR_CONTACT_EMAILS_JSON must be valid JSON when configured."
    );
  }

  return {
    resendApiKey,
    fromEmail,
    fallbackToEmail,
    recipientMap,
  };
}

async function sendEmail(options: {
  resendApiKey: string;
  fromEmail: string;
  toEmail: string;
  professorName: string;
  senderName: string;
  senderEmail: string;
  subject: string;
  message: string;
  slug: string;
}) {
  const response = await fetch(RESEND_API_URL, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${options.resendApiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: options.fromEmail,
      to: [options.toEmail],
      reply_to: options.senderEmail,
      subject: `[Professor Site] ${options.subject}`,
      text: [
        `Professor: ${options.professorName}`,
        `Professor slug: ${options.slug}`,
        `Sender name: ${options.senderName}`,
        `Sender email: ${options.senderEmail}`,
        `Subject: ${options.subject}`,
        "",
        "Message:",
        options.message,
      ].join("\n"),
    }),
  });

  const rawText = await response.text();

  if (!response.ok) {
    throw new Error(rawText || "The mail provider rejected the request.");
  }
}

export async function POST(request: Request) {
  if (exceedsContentLength(request, 8_000)) {
    return NextResponse.json({ error: "Request is too large." }, { status: 413 });
  }

  const rateLimit = checkRateLimit(request, "contact-professor", 5, 60 * 60_000);
  if (!rateLimit.allowed) {
    return NextResponse.json(
      { error: "Too many messages have been submitted. Please try again later." },
      {
        status: 429,
        headers: { "Retry-After": String(rateLimit.retryAfterSeconds) },
      }
    );
  }

  try {
    const body = (await request.json()) as ContactProfessorRequest;
    const slug = getText(body.slug);
    const name = getText(body.name);
    const email = getText(body.email).toLowerCase();
    const subject = getText(body.subject);
    const message = getText(body.message);

    if (!slug || !name || !email || !subject || !message) {
      return NextResponse.json(
        { error: "Name, email, subject, and message are required." },
        { status: 400 }
      );
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) {
      return NextResponse.json(
        { error: "Enter a valid reply email address." },
        { status: 400 }
      );
    }

    if (name.length > 80 || subject.length > 120 || message.length > 2000) {
      return NextResponse.json(
        { error: "One or more fields are too long." },
        { status: 400 }
      );
    }

    const { profiles } = await fetchProfilesForSite();
    const professor = profiles.find((profile) => profile.slug === slug);

    if (!professor) {
      return NextResponse.json(
        { error: "This professor could not be found." },
        { status: 404 }
      );
    }

    const config = getContactConfig();

    if (!config.resendApiKey || !config.fromEmail) {
      return NextResponse.json(
        {
          error:
            "Reach out is not configured yet. Add RESEND_API_KEY and REACH_OUT_FROM_EMAIL on the server.",
        },
        { status: 503 }
      );
    }

    const recipient =
      config.recipientMap[slug]?.trim() || config.fallbackToEmail;

    if (!recipient) {
      return NextResponse.json(
        {
          error:
            "This professor does not have a contact recipient configured yet.",
        },
        { status: 503 }
      );
    }

    await sendEmail({
      resendApiKey: config.resendApiKey,
      fromEmail: config.fromEmail,
      toEmail: recipient,
      professorName: professor.name,
      senderName: name,
      senderEmail: email,
      subject,
      message,
      slug,
    });

    return NextResponse.json({
      ok: true,
      message: "Your message was routed successfully.",
    });
  } catch (error) {
    console.error("Faculty contact request failed", error);
    return NextResponse.json(
      { error: "Unable to route your message right now. Please try again later." },
      { status: 500 }
    );
  }
}
