import { NextResponse } from "next/server";
import {
  ADMIN_SESSION_COOKIE,
  ADMIN_SESSION_MAX_AGE_SECONDS,
  createAdminSessionToken,
  hasValidAdminSession,
  isAdminAuthConfigured,
  verifyAdminCredentials,
} from "@/lib/adminAuth";
import {
  checkRateLimit,
  exceedsContentLength,
} from "@/lib/requestProtection";

export async function GET(request: Request) {
  return NextResponse.json({ authenticated: hasValidAdminSession(request) });
}

export async function POST(request: Request) {
  if (exceedsContentLength(request, 4_000)) {
    return NextResponse.json({ error: "Request is too large." }, { status: 413 });
  }

  const rateLimit = checkRateLimit(request, "admin-session", 10, 15 * 60_000);
  if (!rateLimit.allowed) {
    return NextResponse.json(
      { error: "Too many sign-in attempts. Please wait before trying again." },
      {
        status: 429,
        headers: { "Retry-After": String(rateLimit.retryAfterSeconds) },
      }
    );
  }

  if (!isAdminAuthConfigured()) {
    return NextResponse.json(
      { error: "Faculty administration is not configured." },
      { status: 503 }
    );
  }

  const body = (await request.json()) as {
    username?: unknown;
    password?: unknown;
  };
  const username = typeof body.username === "string" ? body.username : "";
  const password = typeof body.password === "string" ? body.password : "";

  if (!verifyAdminCredentials(username, password)) {
    return NextResponse.json(
      { error: "The username or password is incorrect." },
      { status: 401 }
    );
  }

  const response = NextResponse.json({ authenticated: true });
  response.cookies.set(
    ADMIN_SESSION_COOKIE,
    createAdminSessionToken(username),
    {
      httpOnly: true,
      maxAge: ADMIN_SESSION_MAX_AGE_SECONDS,
      path: "/",
      sameSite: "strict",
      secure: process.env.NODE_ENV === "production",
    }
  );
  return response;
}

export async function DELETE() {
  const response = NextResponse.json({ authenticated: false });
  response.cookies.set(ADMIN_SESSION_COOKIE, "", {
    httpOnly: true,
    maxAge: 0,
    path: "/",
    sameSite: "strict",
    secure: process.env.NODE_ENV === "production",
  });
  return response;
}
