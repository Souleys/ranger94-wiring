import { APICallError } from "ai";
import { DEFAULT_GEMINI_MODEL } from "../src/lib/grounding";

export const LOCAL_CONNECT_TIMEOUT_MS = 4000;
export const LIGHTER_GEMINI_MODEL = "gemini-3.5-flash-lite";
export const QUOTA_MESSAGE = "daily free limit reached, try again later";
export const BUSY_MESSAGE = "Gemini is busy right now. Try again later.";
export const ALL_FAILED_MESSAGE =
  "The assistant could not answer. The PC model and Gemini were both unavailable. Try again later.";
export const LOCAL_FAILED_MESSAGE = "The PC model did not answer. Try again later.";
export const GENERIC_FAILED_MESSAGE = "The assistant could not answer. Try again.";

export type ProviderLabel = "PC model" | "Gemini";

export type LocalConfig = {
  baseUrl: string;
  apiKey: string;
  model: string;
};

export type GeminiConfig = {
  apiKey: string;
  model: string;
  fallbackModel: string;
};

export function localBaseUrl(raw: string): string {
  const trimmed = raw.trim().replace(/\/+$/, "");
  return trimmed.endsWith("/v1") ? trimmed : `${trimmed}/v1`;
}

export function readLocalConfig(env: NodeJS.ProcessEnv = process.env): LocalConfig | null {
  const url = env.LOCAL_LLM_URL?.trim();
  const apiKey = env.LOCAL_LLM_KEY?.trim();
  const model = env.LOCAL_LLM_MODEL?.trim();
  if (!url || !apiKey || !model) return null;
  return { baseUrl: localBaseUrl(url), apiKey, model };
}

export function readGeminiConfig(env: NodeJS.ProcessEnv = process.env): GeminiConfig | null {
  const apiKey = env.GOOGLE_GENERATIVE_AI_API_KEY?.trim();
  if (!apiKey) return null;
  const model = env.GEMINI_MODEL?.trim() || DEFAULT_GEMINI_MODEL;
  const fallbackModel = env.GEMINI_FALLBACK_MODEL?.trim() || LIGHTER_GEMINI_MODEL;
  return { apiKey, model, fallbackModel };
}

export function providerStatus(env: NodeJS.ProcessEnv = process.env) {
  const local = readLocalConfig(env);
  const gemini = readGeminiConfig(env);
  const configured = Boolean(local || gemini);
  return {
    configured,
    model: gemini?.model ?? local?.model ?? DEFAULT_GEMINI_MODEL,
    message: configured ? "ready" : "assistant not configured yet",
    providers: {
      local: {
        configured: Boolean(local),
        model: local?.model ?? null,
      },
      gemini: {
        configured: Boolean(gemini),
        model: gemini?.model ?? null,
        fallbackModel: gemini ? gemini.fallbackModel : null,
      },
    },
  };
}

function errorText(error: unknown): string {
  if (error instanceof Error) return `${error.name} ${error.message}`;
  return String(error);
}

export function statusCodeOf(error: unknown): number | undefined {
  if (APICallError.isInstance(error)) return error.statusCode;
  if (error && typeof error === "object" && "statusCode" in error) {
    const code = (error as { statusCode?: unknown }).statusCode;
    if (typeof code === "number") return code;
  }
  return undefined;
}

export function isQuotaError(error: unknown): boolean {
  if (statusCodeOf(error) === 429) return true;
  return /\b429\b|RESOURCE_EXHAUSTED|quota/i.test(errorText(error));
}

export function isBusyError(error: unknown): boolean {
  const status = statusCodeOf(error);
  if (status === 503 || status === 502 || status === 504) return true;
  return /\b503\b|high demand|unavailable|overloaded/i.test(errorText(error));
}

export function shouldTryLighterGemini(error: unknown): boolean {
  return isQuotaError(error) || isBusyError(error);
}

export function failureMessage(error: unknown, tried: { local: boolean; gemini: boolean }): string {
  if (tried.local && tried.gemini) {
    if (isQuotaError(error)) {
      return "The PC model did not answer, and Gemini hit its daily free limit. Try again later.";
    }
    if (isBusyError(error)) {
      return "The PC model did not answer, and Gemini is busy right now. Try again later.";
    }
    return ALL_FAILED_MESSAGE;
  }
  if (tried.gemini && isQuotaError(error)) return QUOTA_MESSAGE;
  if (tried.gemini && isBusyError(error)) return BUSY_MESSAGE;
  if (tried.local && !tried.gemini) return LOCAL_FAILED_MESSAGE;
  return GENERIC_FAILED_MESSAGE;
}

export async function probeLocal(config: LocalConfig, timeoutMs = LOCAL_CONNECT_TIMEOUT_MS): Promise<boolean> {
  try {
    const response = await fetch(`${config.baseUrl}/models`, {
      headers: { Authorization: `Bearer ${config.apiKey}` },
      signal: AbortSignal.timeout(timeoutMs),
    });
    return response.ok;
  } catch {
    return false;
  }
}
