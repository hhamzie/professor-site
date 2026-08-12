import "server-only";

type RateLimitEntry = {
  count: number;
  resetAt: number;
};

const rateLimits = new Map<string, RateLimitEntry>();

function getClientIdentifier(request: Request) {
  return (
    request.headers.get("cf-connecting-ip") ??
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    "local"
  );
}

export function exceedsContentLength(request: Request, maxBytes: number) {
  const contentLength = Number(request.headers.get("content-length") ?? "0");
  return Number.isFinite(contentLength) && contentLength > maxBytes;
}

export function checkRateLimit(
  request: Request,
  bucket: string,
  limit: number,
  windowMs: number
) {
  const now = Date.now();
  const key = `${bucket}:${getClientIdentifier(request)}`;
  const existing = rateLimits.get(key);

  if (!existing || existing.resetAt <= now) {
    rateLimits.set(key, { count: 1, resetAt: now + windowMs });
    return { allowed: true, retryAfterSeconds: 0 };
  }

  if (existing.count >= limit) {
    return {
      allowed: false,
      retryAfterSeconds: Math.max(1, Math.ceil((existing.resetAt - now) / 1000)),
    };
  }

  existing.count += 1;
  return { allowed: true, retryAfterSeconds: 0 };
}

export function hasSafeAssistantMessages(
  messages: Array<{ role: string; text: string }>,
  options: { maxMessages: number; maxTextLength: number }
) {
  return (
    messages.length > 0 &&
    messages.length <= options.maxMessages &&
    messages.every(
      (message) =>
        message.text.trim().length > 0 &&
        message.text.length <= options.maxTextLength
    )
  );
}
