"use client";

import { BookOpen, LogOut, Search, Settings } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAdminAuth } from "@/hooks/useAdminAuth";

function navigationClassName(isCurrent: boolean) {
  return `button-quiet ${
    isCurrent
      ? "bg-[var(--brand-surface-muted)] text-[var(--brand-ink-strong)]"
      : "text-[var(--brand-ink-soft)]"
  }`;
}

export default function SiteHeader() {
  const pathname = usePathname();
  const { isAuthenticated, isReady, logout } = useAdminAuth();
  const isHome = pathname === "/";
  const isDirectory = pathname.startsWith("/professors");
  const isAdmin = pathname.startsWith("/admin");

  return (
    <header className="relative z-30 border-b border-[var(--brand-line)] bg-white">
      <div className="site-container flex min-h-16 items-center justify-between gap-3 py-2">
        <Link
          href="/"
          aria-current={isHome ? "page" : undefined}
          className="flex min-w-0 items-center gap-3 text-[var(--brand-ink-strong)] no-underline"
        >
          <span className="flex h-9 w-9 shrink-0 items-center justify-center border border-[var(--brand-line-strong)] bg-[var(--brand-surface)] text-[var(--brand-accent-strong)]">
            <BookOpen aria-hidden="true" size={18} strokeWidth={1.8} />
          </span>
          <span className="min-w-0 leading-none">
            <span className="block text-[0.68rem] font-bold uppercase tracking-[0.16em] text-[var(--brand-accent-strong)]">
              40Core
            </span>
            <span className="mt-1 hidden truncate text-sm font-semibold min-[420px]:block">
              Faculty Directory
            </span>
          </span>
        </Link>

        <nav aria-label="Primary navigation" className="flex items-center gap-1">
          <Link
            href="/professors"
            aria-label="Browse faculty"
            aria-current={isDirectory ? "page" : undefined}
            className={navigationClassName(isDirectory)}
          >
            <Search aria-hidden="true" size={17} strokeWidth={1.9} />
            <span className="hidden sm:inline">Browse faculty</span>
          </Link>

          {isReady && isAuthenticated ? (
            <>
              {!isAdmin ? (
                <Link
                  href="/admin"
                  aria-label="Open faculty administration"
                  className={navigationClassName(false)}
                >
                  <Settings aria-hidden="true" size={17} strokeWidth={1.9} />
                  <span className="hidden sm:inline">Admin</span>
                </Link>
              ) : null}
              <button
                type="button"
                onClick={logout}
                aria-label="Log out of faculty administration"
                className="button-quiet text-[var(--brand-ink-soft)]"
              >
                <LogOut aria-hidden="true" size={17} strokeWidth={1.9} />
                <span className="hidden sm:inline">Log out</span>
              </button>
            </>
          ) : (
            <Link
              href="/admin"
              aria-label="Open faculty administration login"
              aria-current={isAdmin ? "page" : undefined}
              className={navigationClassName(isAdmin)}
            >
              <Settings aria-hidden="true" size={17} strokeWidth={1.9} />
              <span className="hidden sm:inline">Admin</span>
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
}
