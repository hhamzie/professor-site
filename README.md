# 40Core Faculty Directory

A focused directory for exploring engineering faculty by research area, department,
publication, grant, partnership, and intellectual property. The public experience is
built for quick discovery; the protected admin area manages the underlying profiles.

## Run locally

Requirements: Node.js 22.13 or newer and npm.

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Copy `.env.example` to
`.env.local` when you want to enable the optional integrations below.

## Project map

- `app/` — pages and server routes
- `components/` — public and admin interface components
- `data/profiles/` — built-in faculty profiles and profile types
- `hooks/` — browser-facing profile, save, and session state
- `lib/` — Supabase access and server-side request protection
- `supabase/schema.sql` — profile table and image-bucket setup

## Faculty data

Without Supabase, the site starts with the profiles in `data/profiles/`. Admin edits
are saved only in the current browser. With Supabase configured, public reads and
admin writes use the shared database instead.

The file `data/profiles/generatedGrantHistory.ts` is an unverified import archive.
It is not shown publicly; verify an award against an authoritative source before
moving it into a faculty profile.

## Admin access

Admin sessions are signed on the server and stored in an HTTP-only cookie. Configure
all three values before deploying:

```bash
ADMIN_USERNAME=faculty-admin
ADMIN_PASSWORD=use-a-long-unique-password
ADMIN_SESSION_SECRET=use-a-long-random-signing-secret
```

Local development falls back to `admin` / `password` when these variables are absent.
There is no production fallback. Supabase profile writes and photo uploads reject
requests without a valid admin session.

## Supabase

1. Create a Supabase project.
2. Run `supabase/schema.sql` in the SQL editor.
3. Add the following to `.env.local` and restart the server:

```bash
NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
SUPABASE_PROFILE_IMAGE_BUCKET=faculty-profile-images
```

Keep the service-role key server-side. If Supabase is configured but unavailable,
the admin editor blocks writes instead of silently creating a separate browser copy.

## Profile search assistant

The directory search itself is deterministic and runs locally in the browser. An
optional profile assistant can answer questions about the faculty profile being
viewed:

```bash
OPENAI_API_KEY=your-api-key
OPENAI_PROFILE_ASSISTANT_MODEL=gpt-5-mini
```

`OPENAI_PROFILE_ASSISTANT_API_KEY` can override the shared key. Assistant routes use
canonical server data, request-size limits, and a best-effort in-memory rate limit.
Use a shared rate-limit store when deploying across multiple server instances.

## Contact routing

The profile contact form uses Resend. It collects a reply address and routes each
message to a professor-specific recipient or the directory fallback:

```bash
RESEND_API_KEY=your-resend-key
REACH_OUT_FROM_EMAIL=Faculty Directory <noreply@yourdomain.com>
REACH_OUT_FALLBACK_TO_EMAIL=faculty-admin@yourdomain.com
PROFESSOR_CONTACT_EMAILS_JSON={"amanda-watson":"awatson@yourdomain.com"}
```

The route validates fields and applies a best-effort in-memory rate limit. Add a
durable rate limiter and bot protection before opening the form to high public traffic.

## Checks

```bash
npm run lint
npm run build
```
