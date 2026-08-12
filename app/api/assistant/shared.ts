import type {
  AssistantChatMessage,
  AssistantProfileContext,
  CatalogAssistantAction,
  CatalogAssistantResult,
} from "@/data/assistant";

const OPENAI_CHAT_COMPLETIONS_URL =
  "https://api.openai.com/v1/chat/completions";
const PROFILE_ASSISTANT_MODEL =
  process.env.OPENAI_PROFILE_ASSISTANT_MODEL ??
  process.env.OPENAI_ASSISTANT_MODEL ??
  "gpt-5-mini";
const CATALOG_ASSISTANT_MODEL =
  process.env.OPENAI_CATALOG_ASSISTANT_MODEL ??
  process.env.OPENAI_ASSISTANT_MODEL ??
  "gpt-5-mini";

const catalogResponseSchema = {
  name: "catalog_routing",
  strict: true,
  schema: {
    type: "object",
    additionalProperties: false,
    properties: {
      reply: {
        type: "string",
      },
      action: {
        type: "string",
        enum: ["none", "open_profile", "focus_results"],
      },
      openProfileSlug: {
        anyOf: [
          {
            type: "string",
          },
          {
            type: "null",
          },
        ],
      },
      focusSlugs: {
        type: "array",
        items: {
          type: "string",
        },
        maxItems: 6,
      },
      recommendations: {
        type: "array",
        maxItems: 6,
        items: {
          type: "object",
          additionalProperties: false,
          properties: {
            slug: {
              type: "string",
            },
            name: {
              type: "string",
            },
            reason: {
              type: "string",
            },
          },
          required: ["slug", "name", "reason"],
        },
      },
    },
    required: [
      "reply",
      "action",
      "openProfileSlug",
      "focusSlugs",
      "recommendations",
    ],
  },
} as const;

function getOpenAIKey(kind: "profile" | "catalog") {
  const apiKey =
    (kind === "profile"
      ? process.env.OPENAI_PROFILE_ASSISTANT_API_KEY
      : process.env.OPENAI_CATALOG_ASSISTANT_API_KEY) ??
    process.env.OPENAI_API_KEY;

  if (!apiKey) {
    throw new Error(
      "OpenAI is not configured yet. Add OPENAI_API_KEY or an assistant-specific API key to your environment to enable the faculty assistants."
    );
  }

  return apiKey;
}

function formatList(label: string, items: string[]) {
  if (items.length === 0) {
    return `${label}: None listed.`;
  }

  return `${label}: ${items.join("; ")}`;
}

function formatProfileContext(profile: AssistantProfileContext) {
  return [
    `Slug: ${profile.slug}`,
    `Name: ${profile.name}`,
    `Title: ${profile.title}`,
    `Department: ${profile.department}`,
    `Bio: ${profile.bio}`,
    formatList("Research interests", profile.researchInterests),
    formatList("Associations", profile.associations),
    formatList("Grant history", profile.grantHistory),
    formatList("Industry partners", profile.industryPartners),
    formatList("Disclosures", profile.disclosures),
    formatList("Research papers", profile.selectedPapers),
    formatList("Patents", profile.patents),
    formatList("Prior experience", profile.priorExperience),
    formatList("Keywords", profile.keywords),
  ].join("\n");
}

function toChatCompletionMessages(
  systemPrompt: string,
  messages: AssistantChatMessage[]
) {
  return [
    {
      role: "system",
      content: systemPrompt,
    },
    ...messages.slice(-10).map((message) => ({
      role: message.role,
      content: message.text,
    })),
  ];
}

async function callOpenAIChatCompletions(
  body: Record<string, unknown>,
  apiKey: string
) {
  const response = await fetch(OPENAI_CHAT_COMPLETIONS_URL, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  });
  const rawText = await response.text();
  let data: Record<string, unknown> | null = null;

  if (rawText.trim()) {
    try {
      data = JSON.parse(rawText) as Record<string, unknown>;
    } catch {
      if (!response.ok) {
        throw new Error("OpenAI returned an unreadable error response.");
      }

      throw new Error("OpenAI returned an invalid response.");
    }
  }

  if (!response.ok) {
    const message =
      typeof data?.error === "object" &&
      data.error !== null &&
      "message" in data.error &&
      typeof data.error.message === "string"
        ? data.error.message
        : "OpenAI request failed.";

    throw new Error(message);
  }

  if (!data) {
    throw new Error("OpenAI returned an empty response.");
  }

  return data;
}

function readAssistantText(data: unknown) {
  const content = (data as { choices?: Array<{ message?: { content?: unknown } }> })
    ?.choices?.[0]?.message?.content;

  if (typeof content === "string" && content.trim()) {
    return normalizeAssistantText(content);
  }

  if (Array.isArray(content)) {
    const combinedText = content
      .map((item) =>
        typeof item === "object" &&
        item !== null &&
        "text" in item &&
        typeof item.text === "string"
          ? item.text
          : ""
      )
      .join("")
      .trim();

    if (combinedText) {
      return normalizeAssistantText(combinedText);
    }
  }

  throw new Error("The assistant did not return any text.");
}

function normalizeAssistantText(text: string) {
  return text
    .replace(/\r\n/g, "\n")
    .replace(/\s+[–—]\s+/g, ", ")
    .replace(/\s+-\s+/g, ", ")
    .replace(/(^|\n)\s*[-*•]\s+/g, "$1")
    .replace(/[^\S\n]{2,}/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function normalizeCatalogAction(value: unknown): CatalogAssistantAction {
  return value === "open_profile" ||
    value === "focus_results" ||
    value === "none"
    ? value
    : "none";
}

export async function generateProfessorAssistantReply(options: {
  professor: AssistantProfileContext;
  messages: AssistantChatMessage[];
}) {
  const systemPrompt = [
    `You are the faculty profile assistant for ${options.professor.name}.`,
    "Answer using only the supplied faculty profile context.",
    "If the answer is not in the profile, say that it is not listed in this catalog yet instead of guessing.",
    "Stay focused on this professor.",
    "Use a professional, straightforward tone.",
    "Keep the response concise, clear, and easy to understand.",
    "Avoid dashes and em dashes in the reply.",
    "Prefer short sentences or commas instead of bullet points.",
    "Avoid jargon and overly complex wording.",
    "",
    "Faculty profile context:",
    formatProfileContext(options.professor),
  ].join("\n");

  const data = await callOpenAIChatCompletions({
    model: PROFILE_ASSISTANT_MODEL,
    messages: toChatCompletionMessages(systemPrompt, options.messages),
  }, getOpenAIKey("profile"));

  return readAssistantText(data);
}

export async function generateCatalogAssistantResult(options: {
  profiles: AssistantProfileContext[];
  messages: AssistantChatMessage[];
}): Promise<CatalogAssistantResult> {
  const profilesBySlug = new Map(
    options.profiles.map((profile) => [profile.slug, profile])
  );

  const catalogContext = options.profiles
    .map(
      (profile, index) =>
        `Professor ${index + 1}\n${formatProfileContext(profile)}`
    )
    .join("\n\n");

  const systemPrompt = [
    "You are the Faculty Catalog assistant.",
    "Help users find the most relevant professors based only on the supplied faculty profiles.",
    "Treat the latest user message as a search query coming from the main catalog search bar, not an ongoing chat.",
    "Recommend between 1 and 4 professors when you have a meaningful match.",
    "Use action=open_profile when there is one clearly best professor to send the user to directly.",
    "Use action=focus_results when several professors should be shown together.",
    "Use action=none if the best response is guidance without navigation.",
    "Only reference slugs that exist in the provided catalog.",
    "Do not invent professors, research areas, grants, or affiliations.",
    "Use a professional, straightforward tone.",
    "Keep the reply concise and easy to understand.",
    "Write the reply like a short search summary, not like a greeting or chat response.",
    "Avoid dashes and em dashes in the reply.",
    "Prefer short sentences or commas instead of bullet points.",
    "Avoid jargon and overly complex wording.",
    "",
    "Faculty catalog context:",
    catalogContext,
  ].join("\n");

  const data = await callOpenAIChatCompletions({
    model: CATALOG_ASSISTANT_MODEL,
    messages: toChatCompletionMessages(systemPrompt, options.messages),
    response_format: {
      type: "json_schema",
      json_schema: catalogResponseSchema,
    },
  }, getOpenAIKey("catalog"));

  const rawText = readAssistantText(data);
  const parsed = JSON.parse(rawText) as Partial<CatalogAssistantResult>;
  const action = normalizeCatalogAction(parsed.action);

  const focusSlugs = Array.isArray(parsed.focusSlugs)
    ? parsed.focusSlugs.filter(
        (slug): slug is string =>
          typeof slug === "string" && profilesBySlug.has(slug)
      )
    : [];

  const openProfileSlug =
    typeof parsed.openProfileSlug === "string" &&
    profilesBySlug.has(parsed.openProfileSlug)
      ? parsed.openProfileSlug
      : null;

  const recommendations = Array.isArray(parsed.recommendations)
    ? parsed.recommendations
        .filter(
          (
            item
          ): item is {
            slug: string;
            name: string;
            reason: string;
          } =>
            typeof item === "object" &&
            item !== null &&
            typeof item.slug === "string" &&
            profilesBySlug.has(item.slug) &&
            typeof item.name === "string" &&
            typeof item.reason === "string"
        )
        .map((item) => ({
          slug: item.slug,
          name: profilesBySlug.get(item.slug)?.name ?? item.name,
          reason: normalizeAssistantText(item.reason),
        }))
    : [];

  const resolvedAction =
    action === "open_profile" && openProfileSlug
      ? "open_profile"
      : action === "focus_results" && focusSlugs.length > 0
        ? "focus_results"
        : openProfileSlug
          ? "open_profile"
          : focusSlugs.length > 0
            ? "focus_results"
            : "none";

  return {
    reply:
      typeof parsed.reply === "string" && parsed.reply.trim()
        ? normalizeAssistantText(parsed.reply)
        : "I found a few relevant faculty options for you.",
    action: resolvedAction,
    openProfileSlug: resolvedAction === "open_profile" ? openProfileSlug : null,
    focusSlugs: resolvedAction === "focus_results" ? focusSlugs : [],
    recommendations,
  };
}
