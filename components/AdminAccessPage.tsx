"use client";

import { LoaderCircle, LockKeyhole, LogIn } from "lucide-react";
import type { FormEvent } from "react";
import { useEffect, useState } from "react";
import AdminProfileEditor from "@/components/AdminProfileEditor";
import SiteHeader from "@/components/SiteHeader";
import { useAdminAuth } from "@/hooks/useAdminAuth";

export default function AdminAccessPage() {
  const { isAuthenticated, isReady, login } = useAdminAuth();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (isReady && !isAuthenticated) {
      setUsername("");
      setPassword("");
    }
  }, [isAuthenticated, isReady]);

  async function handleLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (isSubmitting) {
      return;
    }

    setErrorMessage("");
    setIsSubmitting(true);

    try {
      const result = await login(username, password);

      if (!result.ok) {
        setErrorMessage(result.error);
      }
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Unable to sign in right now. Please try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  const isFormIncomplete = username.trim().length === 0 || password.length === 0;

  if (!isReady) {
    return (
      <>
        <SiteHeader />
        <main
          id="main-content"
          tabIndex={-1}
          className="min-h-screen text-[var(--brand-ink)]"
        >
          <section className="mx-auto max-w-xl px-6 py-20 sm:py-24">
            <div
              role="status"
              aria-live="polite"
              className="surface flex items-center gap-4 p-7"
            >
              <LoaderCircle
                aria-hidden="true"
                size={22}
                className="shrink-0 animate-spin text-[var(--brand-accent-strong)]"
              />
              <div>
                <p className="eyebrow">Faculty administration</p>
                <h1 className="display-type mt-2 text-3xl">
                  Checking your session…
                </h1>
              </div>
            </div>
          </section>
        </main>
      </>
    );
  }

  if (isAuthenticated) {
    return (
      <>
        <SiteHeader />
        <AdminProfileEditor />
      </>
    );
  }

  return (
    <>
      <SiteHeader />
      <main
        id="main-content"
        tabIndex={-1}
        className="min-h-screen text-[var(--brand-ink)]"
      >
        <section className="mx-auto max-w-xl px-6 py-16 sm:py-24">
          <div className="surface p-7 sm:p-9">
            <div className="flex h-11 w-11 items-center justify-center border border-[var(--brand-line-strong)] bg-[var(--brand-surface)] text-[var(--brand-accent-strong)]">
              <LockKeyhole aria-hidden="true" size={20} strokeWidth={1.9} />
            </div>
            <p className="eyebrow mt-6">Faculty administration</p>
            <h1 className="display-type mt-3 text-4xl">
              Sign in to manage profiles
            </h1>
            <p
              id="admin-login-description"
              className="mt-4 text-sm leading-6 text-[var(--brand-ink-soft)]"
            >
              Use your directory administrator credentials to continue to the
              profile editor.
            </p>

            <form
              onSubmit={handleLogin}
              aria-describedby="admin-login-description"
              className="mt-8 space-y-5 border-t border-[var(--brand-line)] pt-7"
            >
              <label htmlFor="admin-username" className="block">
                <span className="text-sm font-bold text-[var(--brand-ink-strong)]">
                  Username
                </span>
                <input
                  id="admin-username"
                  name="username"
                  autoComplete="username"
                  value={username}
                  onChange={(event) => {
                    setUsername(event.target.value);
                    setErrorMessage("");
                  }}
                  required
                  disabled={isSubmitting}
                  className="field mt-2"
                />
              </label>

              <label htmlFor="admin-password" className="block">
                <span className="text-sm font-bold text-[var(--brand-ink-strong)]">
                  Password
                </span>
                <input
                  id="admin-password"
                  name="password"
                  type="password"
                  autoComplete="current-password"
                  value={password}
                  onChange={(event) => {
                    setPassword(event.target.value);
                    setErrorMessage("");
                  }}
                  required
                  disabled={isSubmitting}
                  className="field mt-2"
                />
              </label>

              {errorMessage ? (
                <div
                  id="admin-login-error"
                  role="alert"
                  className="border-l-4 border-[var(--brand-danger)] bg-[var(--brand-surface)] px-4 py-3 text-sm text-[var(--brand-danger)]"
                >
                  {errorMessage}
                </div>
              ) : null}

              <button
                type="submit"
                disabled={isSubmitting || isFormIncomplete}
                className="button-primary w-full"
              >
                {isSubmitting ? (
                  <LoaderCircle
                    aria-hidden="true"
                    size={17}
                    className="animate-spin"
                  />
                ) : (
                  <LogIn aria-hidden="true" size={17} />
                )}
                {isSubmitting ? "Signing in…" : "Sign in"}
              </button>
            </form>
          </div>
        </section>
      </main>
    </>
  );
}
