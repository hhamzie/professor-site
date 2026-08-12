import "server-only";

import { createHmac, timingSafeEqual } from "node:crypto";

export const ADMIN_SESSION_COOKIE = "faculty-admin-session";
export const ADMIN_SESSION_MAX_AGE_SECONDS = 60 * 60 * 8;

function getAdminUsername() {
  return process.env.ADMIN_USERNAME?.trim() ||
    (process.env.NODE_ENV === "production" ? "" : "admin");
}

function getAdminPassword() {
  return process.env.ADMIN_PASSWORD ||
    (process.env.NODE_ENV === "production" ? "" : "password");
}

function getSessionSecret() {
  return process.env.ADMIN_SESSION_SECRET ||
    (process.env.NODE_ENV === "production"
      ? ""
      : "local-development-session-secret-change-before-deploying");
}

function safeEqual(left: string, right: string) {
  const leftBuffer = Buffer.from(left);
  const rightBuffer = Buffer.from(right);

  if (leftBuffer.length !== rightBuffer.length) {
    return false;
  }

  return timingSafeEqual(leftBuffer, rightBuffer);
}

function sign(value: string) {
  return createHmac("sha256", getSessionSecret())
    .update(value)
    .digest("base64url");
}

function readCookie(request: Request, name: string) {
  const cookieHeader = request.headers.get("cookie") ?? "";

  for (const cookie of cookieHeader.split(";")) {
    const [cookieName, ...valueParts] = cookie.trim().split("=");
    if (cookieName === name) {
      return decodeURIComponent(valueParts.join("="));
    }
  }

  return "";
}

export function isAdminAuthConfigured() {
  return Boolean(getAdminUsername() && getAdminPassword() && getSessionSecret());
}

export function verifyAdminCredentials(username: string, password: string) {
  if (!isAdminAuthConfigured()) {
    return false;
  }

  return safeEqual(username.trim(), getAdminUsername()) && safeEqual(password, getAdminPassword());
}

export function createAdminSessionToken(username: string) {
  const expiresAt = Math.floor(Date.now() / 1000) + ADMIN_SESSION_MAX_AGE_SECONDS;
  const payload = Buffer.from(`${username.trim()}:${expiresAt}`).toString("base64url");
  return `${payload}.${sign(payload)}`;
}

export function hasValidAdminSession(request: Request) {
  const token = readCookie(request, ADMIN_SESSION_COOKIE);
  const [payload, signature] = token.split(".");

  if (!payload || !signature || !getSessionSecret()) {
    return false;
  }

  if (!safeEqual(signature, sign(payload))) {
    return false;
  }

  try {
    const decoded = Buffer.from(payload, "base64url").toString("utf8");
    const divider = decoded.lastIndexOf(":");
    const username = decoded.slice(0, divider);
    const expiresAt = Number(decoded.slice(divider + 1));

    return (
      username === getAdminUsername() &&
      Number.isFinite(expiresAt) &&
      expiresAt > Math.floor(Date.now() / 1000)
    );
  } catch {
    return false;
  }
}
