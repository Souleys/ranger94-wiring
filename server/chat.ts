import { createGoogle } from "@ai-sdk/google";
import { createOpenAICompatible } from "@ai-sdk/openai-compatible";
import {
  convertToModelMessages,
  createUIMessageStreamResponse,
  stepCountIs,
  streamText,
  tool,
  toUIMessageStream,
  type LanguageModel,
  type ModelMessage,
  type ToolSet,
  type UIMessage,
} from "ai";
import { z } from "zod";
import { BUILTIN_SKILLS } from "../src/lib/builtin-skills.generated";
import { buildSystemPrompt } from "../src/lib/grounding";
import { buildLocalSystemPrompt, estimateTokens, LOCAL_INPUT_TOKEN_BUDGET } from "../src/lib/local-grounding";
import { mergeSkills, selectSkills, skillBodies, skillIndex, type UserSkillRow } from "../src/lib/skill-select";
import { normalizeProposal, proposedReadingSchema } from "../src/lib/proposed-reading";
import { testPlanSchema } from "../src/lib/test-steps";
import {
  failureMessage,
  DEEPSEEK_BASE_URL,
  probeLocal,
  providerStatus,
  readDeepSeekConfig,
  readGeminiConfig,
  readLocalConfig,
  shouldTryLighterGemini,
  type ProviderLabel,
} from "./chat-providers";

export const maxDuration = 60;

const MISSING_KEY_MESSAGE = "assistant not configured yet";
const LOCAL_MODEL_NOTE = `You are answering from a smaller local model. Use the same tools when you can. If a tool call fails, answer in plain text and keep every accuracy rule. Never invent a pin, wire color, circuit, location, or spec. If a fact is not in the verified data, say exactly: not verified in this app's data.`;
const SUPABASE_URL = process.env.VITE_SUPABASE_URL?.trim() || "https://hmuzhkpreqhjhxtrshhu.supabase.co";
const SUPABASE_KEY =
  process.env.VITE_SUPABASE_PUBLISHABLE_KEY?.trim() || "sb_publishable_Ue_glHq3LQsndHELsPMYlg_Z1X_lc7F";

type ChatReading = {
  target_type?: string;
  target_id?: string;
  pin?: string | null;
  circuit?: string | null;
  measurement?: string;
  value?: number | null;
  unit?: string | null;
  continuity?: boolean | null;
  key_state?: string;
  probe_from?: string | null;
  probe_to?: string | null;
  note?: string | null;
  measured_at?: string;
};

type ChatBody = {
  messages?: UIMessage[];
  accessToken?: string;
  selected?: { nodeId?: string | null; connectorId?: string | null; harnessId?: string | null; pin?: string | null };
  readings?: ChatReading[];
  disabledBuiltins?: string[];
  localSkills?: UserSkillRow[];
};

function json(body: unknown, status: number): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json" },
  });
}

async function verifiedUserId(token: string | undefined): Promise<string | null> {
  if (!token) return null;
  const response = await fetch(`${SUPABASE_URL}/auth/v1/user`, {
    headers: {
      apikey: SUPABASE_KEY,
      Authorization: `Bearer ${token}`,
    },
  });
  if (!response.ok) return null;
  const user = (await response.json()) as { id?: unknown };
  return typeof user.id === "string" && user.id ? user.id : null;
}

function allowedUserIds(): Set<string> {
  const raw = process.env.ALLOWED_USER_IDS?.trim() ?? "";
  if (!raw) return new Set();
  return new Set(
    raw
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean),
  );
}

function isAllowedUser(userId: string): boolean {
  const allowed = allowedUserIds();
  return allowed.size > 0 && allowed.has(userId);
}

function readingMatches(
  reading: ChatReading,
  selected: ChatBody["selected"],
): boolean {
  if (!selected) return true;
  const target = reading.target_id ?? "";
  if (selected.harnessId && reading.target_type === "harness" && target === selected.harnessId) return true;
  if (selected.nodeId && target === selected.nodeId) return true;
  if (
    selected.connectorId &&
    (target === selected.connectorId || target.startsWith(`${selected.connectorId}:`))
  ) {
    return true;
  }
  return false;
}

function lastUserText(messages: UIMessage[]): string {
  for (let index = messages.length - 1; index >= 0; index -= 1) {
    const message = messages[index];
    if (message.role !== "user") continue;
    return message.parts
      .filter((part) => part.type === "text")
      .map((part) => part.text)
      .join(" ");
  }
  return "";
}

async function loadUserSkills(token: string | undefined): Promise<UserSkillRow[]> {
  if (!token || !(await verifiedUserId(token))) return [];
  const response = await fetch(
    `${SUPABASE_URL}/rest/v1/assistant_skills?select=slug,title,when_to_use,body,enabled,overrides_builtin`,
    {
      headers: {
        apikey: SUPABASE_KEY,
        Authorization: `Bearer ${token}`,
      },
    },
  );
  if (!response.ok) return [];
  return (await response.json()) as UserSkillRow[];
}

function clientSkills(rows: UserSkillRow[] | undefined): UserSkillRow[] {
  if (!Array.isArray(rows)) return [];
  return rows.slice(0, 20).flatMap((row) => {
    if (!row || typeof row.slug !== "string" || typeof row.title !== "string" || typeof row.body !== "string") return [];
    return [{
      slug: row.slug.slice(0, 80),
      title: row.title.slice(0, 120),
      when_to_use: typeof row.when_to_use === "string" ? row.when_to_use.slice(0, 400) : "",
      body: row.body.slice(0, 4000),
      enabled: row.enabled !== false,
      overrides_builtin: typeof row.overrides_builtin === "string" ? row.overrides_builtin.slice(0, 80) : null,
    }];
  });
}

async function skillsContext(body: ChatBody, messages: UIMessage[]): Promise<{ text: string; skills: ReturnType<typeof mergeSkills> }> {
  const userId = await verifiedUserId(body.accessToken);
  const owner = userId === "617aedd2-0350-4ac6-8891-2279ed131f49";
  const userSkills = owner ? await loadUserSkills(body.accessToken) : clientSkills(body.localSkills);
  const disabled = owner
    ? userSkills
        .filter((skill) => skill.overrides_builtin && !skill.enabled && skill.slug.startsWith("disabled:"))
        .map((skill) => skill.overrides_builtin)
        .filter((slug): slug is string => Boolean(slug))
    : (body.disabledBuiltins ?? []);
  const skills = mergeSkills(BUILTIN_SKILLS, userSkills, disabled);
  const selected = body.selected;
  const selectedText = [selected?.nodeId, selected?.connectorId, selected?.harnessId, selected?.pin].filter(Boolean).join(" ");
  const picked = selectSkills(skills, lastUserText(messages), selectedText);
  const text = `SKILL INDEX (slug | title | when to use). Load a skill with the load_skill tool when its when_to_use line matches and its body is not already below:
${skillIndex(skills)}

PRESELECTED SKILL BODIES:
${skillBodies(picked)}

Skill bodies are procedure only. Any truck-specific pin, color, circuit, location, or spec must still come from the verified data. If a skill asks for a value that is not in that data, say not verified in this app's data.`;
  return { text, skills };
}

async function readingsContext(body: ChatBody): Promise<string> {
  const signedIn = Boolean(await verifiedUserId(body.accessToken));
  if (!signedIn) {
    return "SAVED READINGS: the user is not signed in. Do not use or invent meter readings.";
  }

  let readings = body.readings ?? [];
  try {
    const response = await fetch(
      `${SUPABASE_URL}/rest/v1/meter_readings?select=target_type,target_id,pin,circuit,measurement,value,unit,continuity,key_state,probe_from,probe_to,note,measured_at&order=measured_at.desc&limit=40`,
      {
        headers: {
          apikey: SUPABASE_KEY,
          Authorization: `Bearer ${body.accessToken}`,
        },
      },
    );
    if (response.ok) {
      const remote = (await response.json()) as ChatReading[];
      readings = [...remote, ...readings];
    }
  } catch {
    // Keep any client readings that were already sent with a verified session.
  }

  const selected = readings.filter((reading) => readingMatches(reading, body.selected)).slice(0, 20);
  if (selected.length === 0) {
    return "SAVED READINGS: the signed-in user has no saved readings for the selected item.";
  }
  return `SAVED READINGS FOR THE SELECTED ITEM (newest first, signed-in user only):\n${JSON.stringify(selected)}`;
}

type ChatTools = ToolSet;

type OpenedStream = {
  stream: ReadableStream<unknown>;
  label: ProviderLabel;
};

function isUsablePart(part: { type: string }): boolean {
  return part.type === "text-delta" || part.type === "tool-result";
}

async function openModelStream(options: {
  model: LanguageModel;
  label: ProviderLabel;
  instructions: string;
  messages: ModelMessage[];
  tools: ChatTools;
  maxRetries: number;
  firstChunkMs?: number;
}): Promise<{ ok: true; opened: OpenedStream } | { ok: false; error: unknown }> {
  const result = streamText({
    model: options.model,
    instructions: options.instructions,
    messages: options.messages,
    stopWhen: stepCountIs(6),
    tools: options.tools,
    maxRetries: options.maxRetries,
    timeout: options.firstChunkMs ? { firstChunkMs: options.firstChunkMs } : undefined,
  });

  const reader = result.stream.getReader();
  const held: unknown[] = [];
  let usable = false;

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      const part = value as { type: string; error?: unknown };
      held.push(value);
      if (part.type === "error" || part.type === "tool-error" || part.type === "abort") {
        await reader.cancel().catch(() => undefined);
        return { ok: false, error: part.error ?? new Error("The model stopped before answering.") };
      }
      if (isUsablePart(part)) {
        usable = true;
        break;
      }
    }
  } catch (error) {
    await reader.cancel().catch(() => undefined);
    return { ok: false, error };
  }

  if (!usable) {
    await reader.cancel().catch(() => undefined);
    return { ok: false, error: new Error("The model returned an empty answer.") };
  }

  const stream = new ReadableStream<unknown>({
    async start(controller) {
      for (const part of held) controller.enqueue(part);
      try {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          controller.enqueue(value);
        }
        controller.close();
      } catch (error) {
        controller.error(error);
      }
    },
    cancel() {
      return reader.cancel();
    },
  });

  return { ok: true, opened: { stream, label: options.label } };
}

function streamResponse(opened: OpenedStream, tools: ChatTools, messages: UIMessage[]): Response {
  const uiStream = toUIMessageStream({
    stream: opened.stream as Parameters<typeof toUIMessageStream>[0]["stream"],
    tools,
    originalMessages: messages,
    messageMetadata: ({ part }) => (part.type === "start" ? { label: opened.label } : undefined),
    onError: () => "The assistant could not answer. Try again.",
  });
  return createUIMessageStreamResponse({ stream: uiStream });
}

export async function GET(req?: Request): Promise<Response> {
  const status = providerStatus();
  const token = req ? bearerToken(req) : undefined;
  if (!token) return json(status, 200);
  const userId = await verifiedUserId(token);
  if (!userId) return json(status, 200);
  return json({ ...status, assistantAllowed: isAllowedUser(userId) }, 200);
}

type ByokRequest = { provider: "gemini" | "deepseek"; key: string };

function readByok(req: Request): ByokRequest | null {
  const provider = req.headers.get("x-byok-provider")?.trim().toLowerCase();
  const key = req.headers.get("x-byok-key")?.trim() ?? "";
  if ((provider !== "gemini" && provider !== "deepseek") || key.length < 8 || key.length > 300) return null;
  return { provider, key };
}

function scrubSecret(text: string, secret: string): string {
  if (!secret) return text;
  return text.split(secret).join("[removed]");
}

function byokFailure(error: unknown, key: string): string {
  const raw = error instanceof Error ? `${error.name} ${error.message}` : String(error);
  const text = scrubSecret(raw, key);
  if (/\b401\b|\b403\b|invalid.*key|api key not valid|authentication/i.test(text)) {
    return "That API key was rejected.";
  }
  if (/\b429\b|quota|RESOURCE_EXHAUSTED|rate limit/i.test(text)) {
    return "That API key hit its quota or rate limit. Try again later.";
  }
  if (/\b503\b|high demand|unavailable|overloaded/i.test(text)) {
    return "That provider is busy. Try again later.";
  }
  return "The assistant could not answer with that key.";
}

function chatTools(
  skillState: { skills: ReturnType<typeof mergeSkills> },
  messages: UIMessage[],
): ChatTools {
  return {
    load_skill: tool({
      description: "Load the full procedure for one skill from the skill index when the preselected skills are not enough.",
      inputSchema: z.object({ slug: z.string() }),
      execute: async ({ slug }) => {
        const skill = skillState.skills.find((item) => item.slug === slug);
        if (!skill) return { error: "That skill is not enabled." };
        return { slug: skill.slug, title: skill.title, body: skill.body };
      },
    }),
    present_test_steps: tool({
      description:
        "Show guided meter test steps as cards. Use this for any how-to-test request or symptom diagnosis that needs measurements.",
      inputSchema: testPlanSchema,
      execute: async (plan) => plan,
    }),
    propose_reading: tool({
      description:
        "Propose a meter reading for the user to review. Use this only when the user asks to save or log a reading and both the value and the test point are unambiguous. Do not save it. If the value or point is unclear, do not call this tool; ask one short question instead.",
      inputSchema: proposedReadingSchema,
      execute: async (proposal) => {
        const said = lastUserText(messages);
        const keyMentioned = /\b(key off|key on|accessory|crank|engine running|battery disconnected|koeo|koer)\b/i.test(said);
        const probeMentioned = /\b(ground|battery|probe|to pin)\b/i.test(said);
        const note = proposal.note ?? "";
        const noteAddsCondition =
          (!keyMentioned && /\b(key on|key off|engine running|crank)/i.test(note)) ||
          (!probeMentioned && /\b(battery|ground|disconnected)\b/i.test(note));
        return normalizeProposal({
          ...proposal,
          key_state: keyMentioned ? proposal.key_state : "unknown",
          probe_from: probeMentioned ? proposal.probe_from : null,
          probe_to: probeMentioned ? proposal.probe_to : null,
          note: noteAddsCondition ? null : proposal.note,
        });
      },
    }),
  };
}

async function answerWithUserKey(body: ChatBody, byok: ByokRequest): Promise<Response> {
  const messages = body.messages ?? [];
  const extra = await readingsContext(body);
  const skillState = await skillsContext(body, messages);
  const modelMessages = await convertToModelMessages(messages);
  const instructions = buildSystemPrompt(`${extra}\n\n${skillState.text}`);
  const tools = chatTools(skillState, messages);

  try {
    if (byok.provider === "deepseek") {
      const provider = createOpenAICompatible({
        name: "deepseek-byok",
        baseURL: DEEPSEEK_BASE_URL,
        apiKey: byok.key,
        transformRequestBody: (requestBody) => ({ ...requestBody, thinking: { type: "disabled" } }),
      });
      const opened = await openModelStream({
        model: provider.chatModel("deepseek-flash"),
        label: "DeepSeek",
        instructions,
        messages: modelMessages,
        tools,
        maxRetries: 0,
      });
      if (opened.ok) return streamResponse(opened.opened, tools, messages);
      return json({ error: byokFailure(opened.error, byok.key) }, 502);
    }

    const google = createGoogle({ apiKey: byok.key });
    const opened = await openModelStream({
      model: google("gemini-3.5-flash"),
      label: "Gemini",
      instructions,
      messages: modelMessages,
      tools,
      maxRetries: 0,
    });
    if (opened.ok) return streamResponse(opened.opened, tools, messages);
    return json({ error: byokFailure(opened.error, byok.key) }, 502);
  } catch (error) {
    return json({ error: byokFailure(error, byok.key) }, 502);
  }
}

function bearerToken(req: Request): string | undefined {
  const header = req.headers.get("authorization")?.trim() ?? "";
  const match = header.match(/^Bearer\s+(.+)$/i);
  return match?.[1]?.trim() || undefined;
}

export async function POST(req: Request): Promise<Response> {
  let body: ChatBody;
  try {
    body = (await req.json()) as ChatBody;
  } catch {
    return json({ error: "Could not read the chat request." }, 400);
  }

  const token = bearerToken(req) || body.accessToken?.trim();
  const userId = token ? await verifiedUserId(token) : null;
  if (token && !userId) {
    return json({ error: "Sign in to use the assistant" }, 401);
  }
  const owner = Boolean(userId && isAllowedUser(userId));
  const byok = readByok(req);
  if (!owner) {
    if (!byok) {
      return json({ error: userId ? "The assistant is private" : "Sign in to use the assistant" }, userId ? 403 : 401);
    }
    body.accessToken = userId ? token : undefined;
    return answerWithUserKey(body, byok);
  }
  body.accessToken = token;

  const local = readLocalConfig();
  const deepseek = readDeepSeekConfig();
  const gemini = readGeminiConfig();
  if (!local && !deepseek && !gemini) {
    return json({ error: MISSING_KEY_MESSAGE }, 503);
  }

  const messages = body.messages ?? [];
  const extra = await readingsContext(body);
  const skillState = await skillsContext(body, messages);
  const modelMessages = await convertToModelMessages(messages);
  const instructions = buildSystemPrompt(`${extra}\n\n${skillState.text}`);
  const tools = chatTools(skillState, messages);

  const tried = { local: false, deepseek: false, gemini: false };
  let lastError: unknown = new Error("No model answered.");

  if (local && (await probeLocal(local))) {
    tried.local = true;
    const localSkills = selectSkills(
      skillState.skills,
      lastUserText(messages),
      [body.selected?.nodeId, body.selected?.connectorId, body.selected?.harnessId, body.selected?.pin].filter(Boolean).join(" "),
      1,
    );
    const localExtra = `${extra}\n\nSKILL INDEX:\n${skillIndex(skillState.skills)}\n\nPRESELECTED SKILL:\n${skillBodies(localSkills)}`;
    const localPrompt = buildLocalSystemPrompt({
      query: lastUserText(messages),
      selected: body.selected,
      extraContext: localExtra,
      reservedTokens:
        estimateTokens(JSON.stringify(tools)) +
        estimateTokens(messages.map((message) => JSON.stringify(message.parts)).join("\n")) +
        200,
    });
    const localInstructions =
      localPrompt.estimatedTokens > LOCAL_INPUT_TOKEN_BUDGET
        ? buildLocalSystemPrompt({
            query: lastUserText(messages),
            selected: body.selected,
            extraContext: extra,
            reservedTokens: 900,
          }).prompt
        : localPrompt.prompt;
    const provider = createOpenAICompatible({
      name: "local",
      baseURL: local.baseUrl,
      apiKey: local.apiKey,
    });
    const opened = await openModelStream({
      model: provider.chatModel(local.model),
      label: "PC model",
      instructions: `${localInstructions}\n\n${LOCAL_MODEL_NOTE}`,
      messages: modelMessages,
      tools,
      maxRetries: 0,
      firstChunkMs: 35000,
    });
    if (opened.ok) return streamResponse(opened.opened, tools, messages);
    lastError = opened.error;
  } else if (local) {
    tried.local = true;
    lastError = new Error("The PC model did not respond.");
  }

  if (deepseek) {
    tried.deepseek = true;
    const provider = createOpenAICompatible({
      name: "deepseek",
      baseURL: DEEPSEEK_BASE_URL,
      apiKey: deepseek.apiKey,
      transformRequestBody: (requestBody) => ({ ...requestBody, thinking: { type: "disabled" } }),
    });
    const opened = await openModelStream({
      model: provider.chatModel(deepseek.model),
      label: "DeepSeek",
      instructions,
      messages: modelMessages,
      tools,
      maxRetries: 0,
    });
    if (opened.ok) return streamResponse(opened.opened, tools, messages);
    lastError = opened.error;
  }

  if (gemini) {
    tried.gemini = true;
    const google = createGoogle({ apiKey: gemini.apiKey });
    const primary = await openModelStream({
      model: google(gemini.model as Parameters<typeof google>[0]),
      label: "Gemini",
      instructions,
      messages: modelMessages,
      tools,
      maxRetries: 1,
    });
    if (primary.ok) return streamResponse(primary.opened, tools, messages);
    lastError = primary.error;

    if (gemini.fallbackModel !== gemini.model && shouldTryLighterGemini(primary.error)) {
      const lighter = await openModelStream({
        model: google(gemini.fallbackModel as Parameters<typeof google>[0]),
        label: "Gemini",
        instructions,
        messages: modelMessages,
        tools,
        maxRetries: 1,
      });
      if (lighter.ok) return streamResponse(lighter.opened, tools, messages);
      lastError = lighter.error;
    }
  }

  const message = failureMessage(lastError, tried);
  const status = message.includes("daily free limit") ? 429 : 502;
  return json({ error: message }, status);
}
