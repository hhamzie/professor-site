"use client";

import { ChevronDown, Mail, Send } from "lucide-react";
import { useId, useState, type FormEvent } from "react";
import type { Profile } from "@/data/profiles";

type ReachOutProfessorProps = {
  professor: Profile;
};

type ReachOutState = {
  name: string;
  email: string;
  subject: string;
  message: string;
};

const INITIAL_STATE: ReachOutState = {
  name: "",
  email: "",
  subject: "",
  message: "",
};

export default function ReachOutProfessor({
  professor,
}: ReachOutProfessorProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [formState, setFormState] = useState(INITIAL_STATE);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [statusMessage, setStatusMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const headingId = useId();
  const formId = useId();
  const nameId = useId();
  const emailId = useId();
  const subjectId = useId();
  const messageId = useId();

  function updateField<K extends keyof ReachOutState>(
    key: K,
    value: ReachOutState[K]
  ) {
    setFormState((currentState) => ({
      ...currentState,
      [key]: value,
    }));
    setStatusMessage("");
    setErrorMessage("");
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (isSubmitting) {
      return;
    }

    setIsSubmitting(true);
    setStatusMessage("");
    setErrorMessage("");

    try {
      const response = await fetch("/api/contact-professor", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          slug: professor.slug,
          name: formState.name,
          email: formState.email,
          subject: formState.subject,
          message: formState.message,
        }),
      });
      const data = (await response.json()) as {
        ok?: boolean;
        message?: string;
        error?: string;
      };

      if (!response.ok) {
        throw new Error(
          typeof data?.error === "string"
            ? data.error
            : "Unable to send your message right now."
        );
      }

      setFormState(INITIAL_STATE);
      setStatusMessage(
        typeof data?.message === "string" && data.message
          ? data.message
          : `Your message was sent to ${professor.name}.`
      );
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Unable to send your message right now."
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <section aria-labelledby={headingId} className="surface p-6 sm:p-7">
      <div className="flex flex-wrap items-start justify-between gap-5">
        <div className="flex max-w-2xl items-start gap-4">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center border border-[var(--brand-line-strong)] bg-[var(--brand-surface)] text-[var(--brand-accent-strong)]">
            <Mail aria-hidden="true" size={19} strokeWidth={1.9} />
          </span>
          <div>
            <p className="eyebrow">Contact</p>
            <h2
              id={headingId}
              className="display-type mt-2 text-2xl text-[var(--brand-ink-strong)]"
            >
              Contact this faculty member
            </h2>
            <p className="mt-2 text-sm leading-6 text-[var(--brand-ink-soft)]">
              Send a note to {professor.name}. Your message will be routed to the
              faculty member or directory team.
            </p>
          </div>
        </div>
        <button
          type="button"
          aria-expanded={isOpen}
          aria-controls={formId}
          onClick={() => setIsOpen((currentState) => !currentState)}
          className="button-secondary shrink-0"
        >
          {isOpen ? "Close form" : "Write a message"}
          <ChevronDown
            aria-hidden="true"
            size={17}
            className={`transition-transform ${isOpen ? "rotate-180" : ""}`}
          />
        </button>
      </div>

      {statusMessage ? (
        <div
          role="status"
          aria-live="polite"
          className="mt-6 border-l-4 border-[var(--brand-success)] bg-[var(--brand-surface)] px-4 py-3 text-sm text-[var(--brand-success)]"
        >
          {statusMessage}
        </div>
      ) : null}

      {errorMessage ? (
        <div
          role="alert"
          className="mt-6 border-l-4 border-[var(--brand-danger)] bg-[var(--brand-surface)] px-4 py-3 text-sm text-[var(--brand-danger)]"
        >
          {errorMessage}
        </div>
      ) : null}

      {isOpen ? (
        <form
          id={formId}
          onSubmit={handleSubmit}
          className="mt-6 space-y-5 border-t border-[var(--brand-line)] pt-6"
        >
          <div className="grid gap-5 sm:grid-cols-2">
            <label htmlFor={nameId} className="block">
              <span className="text-sm font-bold text-[var(--brand-ink-strong)]">
                Name
              </span>
              <input
                id={nameId}
                name="name"
                autoComplete="name"
                value={formState.name}
                onChange={(event) => updateField("name", event.target.value)}
                maxLength={80}
                required
                className="field mt-2"
              />
            </label>

            <label htmlFor={emailId} className="block">
              <span className="text-sm font-bold text-[var(--brand-ink-strong)]">
                Email
              </span>
              <input
                id={emailId}
                name="email"
                type="email"
                autoComplete="email"
                value={formState.email}
                onChange={(event) => updateField("email", event.target.value)}
                maxLength={254}
                required
                className="field mt-2"
              />
            </label>
          </div>

          <label htmlFor={subjectId} className="block">
            <span className="text-sm font-bold text-[var(--brand-ink-strong)]">
              Subject
            </span>
            <input
              id={subjectId}
              name="subject"
              value={formState.subject}
              onChange={(event) => updateField("subject", event.target.value)}
              maxLength={120}
              required
              className="field mt-2"
            />
          </label>

          <label htmlFor={messageId} className="block">
            <span className="text-sm font-bold text-[var(--brand-ink-strong)]">
              Message
            </span>
            <textarea
              id={messageId}
              name="message"
              value={formState.message}
              onChange={(event) => updateField("message", event.target.value)}
              rows={6}
              maxLength={2000}
              required
              className="field mt-2 resize-y"
            />
          </label>

          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[var(--brand-line)] pt-5">
            <p className="max-w-xl text-xs leading-5 text-[var(--brand-ink-soft)]">
              Your email address is included so the recipient can reply to your
              message.
            </p>
            <button
              type="submit"
              disabled={isSubmitting}
              className="button-primary"
            >
              <Send aria-hidden="true" size={17} strokeWidth={1.9} />
              {isSubmitting ? "Sending…" : "Send message"}
            </button>
          </div>
        </form>
      ) : null}
    </section>
  );
}
