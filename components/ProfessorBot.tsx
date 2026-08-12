"use client";

import { Search, Send } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import type { Profile } from "@/data/profiles";
import {
  toAssistantProfileContext,
  type AssistantChatMessage,
} from "@/data/assistant";

type ProfessorBotProps = {
  professor: Profile;
};

const COMPOSER_MAX_HEIGHT = 88;

export default function ProfessorBot({ professor }: ProfessorBotProps) {
  const [messages, setMessages] = useState<AssistantChatMessage[]>([
    {
      role: "assistant",
      text: `Search ${professor.name}'s profile for research, publications, grants, collaborations, or intellectual property.`,
    },
  ]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const composerRef = useRef<HTMLTextAreaElement | null>(null);
  const messagesRef = useRef<HTMLDivElement | null>(null);
  const headingId = useId();
  const composerId = useId();
  const hasConversation = messages.length > 1 || isLoading;

  function resizeComposer(element: HTMLTextAreaElement) {
    element.style.height = "auto";

    const nextHeight = Math.min(element.scrollHeight, COMPOSER_MAX_HEIGHT);
    element.style.height = `${nextHeight}px`;
    element.style.overflowY =
      element.scrollHeight > COMPOSER_MAX_HEIGHT ? "auto" : "hidden";
  }

  useEffect(() => {
    if (composerRef.current) {
      resizeComposer(composerRef.current);
    }
  }, [input]);

  useEffect(() => {
    if (messagesRef.current) {
      messagesRef.current.scrollTop = messagesRef.current.scrollHeight;
    }
  }, [isLoading, messages]);

  async function handleAsk() {
    const question = input.trim();

    if (!question || isLoading) {
      return;
    }

    const nextMessages: AssistantChatMessage[] = [
      ...messages,
      { role: "user", text: question },
    ];

    setMessages(nextMessages);
    setInput("");
    setIsLoading(true);

    try {
      const response = await fetch("/api/assistant/profile", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          professor: toAssistantProfileContext(professor),
          messages: nextMessages,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          typeof data?.error === "string"
            ? data.error
            : "Unable to answer that question right now."
        );
      }

      setMessages([
        ...nextMessages,
        {
          role: "assistant",
          text:
            typeof data?.reply === "string" && data.reply.trim()
              ? data.reply
              : "I could not generate an answer from this profile just now.",
        },
      ]);
    } catch (error) {
      setMessages([
        ...nextMessages,
        {
          role: "assistant",
          text:
            error instanceof Error
              ? error.message
              : "I could not answer right now. Please try again in a moment.",
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <section aria-labelledby={headingId} className="surface p-6 sm:p-7">
      <div className="flex items-start gap-4">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center border border-[var(--brand-line-strong)] bg-[var(--brand-surface)] text-[var(--brand-accent-strong)]">
          <Search aria-hidden="true" size={19} strokeWidth={1.9} />
        </span>
        <div>
          <h2
            id={headingId}
            className="display-type text-2xl text-[var(--brand-ink-strong)]"
          >
            Search this profile
          </h2>
        </div>
      </div>

      <div
        ref={messagesRef}
        role="log"
        aria-label="Profile search conversation"
        aria-live="polite"
        aria-busy={isLoading}
        className={`mt-6 flex flex-col gap-3 overflow-y-auto overscroll-contain border-y border-[var(--brand-line)] bg-[var(--brand-surface)] px-4 py-3 transition-[height,max-height] duration-200 ${
          hasConversation ? "h-80" : "max-h-28"
        }`}
      >
        {messages.map((message, index) => (
          <div
            key={index}
            className={`max-w-[88%] border-l-2 px-3 py-2 text-sm ${
              message.role === "user"
                ? "ml-auto border-[var(--brand-ink-strong)] bg-[var(--brand-surface-raised)] text-[var(--brand-ink-strong)]"
                : "border-[var(--brand-accent)] text-[var(--brand-ink)]"
            }`}
          >
            <p className="mb-1 text-xs font-bold text-[var(--brand-ink-soft)]">
              {message.role === "user" ? "You" : "Profile search"}
            </p>
            <div className="whitespace-pre-wrap break-words leading-6">
              {message.text}
            </div>
          </div>
        ))}

        {isLoading ? (
          <div
            role="status"
            className="max-w-[88%] border-l-2 border-[var(--brand-accent)] px-3 py-2 text-sm text-[var(--brand-ink-soft)]"
          >
            Searching this profile…
          </div>
        ) : null}
      </div>

      <div className="mt-5">
        <label
          htmlFor={composerId}
          className="text-sm font-bold text-[var(--brand-ink-strong)]"
        >
          Question
        </label>
        <div className="mt-2 flex items-end gap-2">
          <textarea
            id={composerId}
            name="profile-question"
            ref={composerRef}
            value={input}
            rows={1}
            onChange={(event) => {
              setInput(event.target.value);
              resizeComposer(event.target);
            }}
            onKeyDown={(event) => {
              if (event.nativeEvent.isComposing) {
                return;
              }

              if (event.key === "Enter" && !event.shiftKey) {
                event.preventDefault();
                void handleAsk();
              }
            }}
            placeholder="Ask about grants, publications, or research interests"
            disabled={isLoading}
            className="field min-h-12 max-h-[88px] flex-1 resize-none overflow-hidden leading-6"
          />
          <button
            type="button"
            onClick={() => void handleAsk()}
            disabled={isLoading || input.trim().length === 0}
            className="button-primary min-h-12 shrink-0"
          >
            <Send aria-hidden="true" size={17} strokeWidth={1.9} />
            <span>{isLoading ? "Searching…" : "Ask"}</span>
          </button>
        </div>
        <p className="mt-2 text-xs leading-5 text-[var(--brand-ink-soft)]">
          Press Enter to ask. Use Shift + Enter for a new line.
        </p>
      </div>
    </section>
  );
}
