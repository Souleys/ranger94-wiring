import { createGoogle } from "@ai-sdk/google";
import {
  APICallError,
  convertToModelMessages,
  streamText,
  type UIMessage,
} from "ai";
import { buildSystemPrompt, DEFAULT_GEMINI_MODEL } from "../src/lib/grounding";

export const maxDuration = 60;

const QUOTA_MESSAGE = "daily free limit reached, try again later";
const MISSING_KEY_MESSAGE = "assistant not configured yet";

function json(body: unknown, status: number): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json" },
  });
}

function isQuotaError(error: unknown): boolean {
  if (APICallError.isInstance(error) && error.statusCode === 429) return true;
  const text = error instanceof Error ? `${error.name} ${error.message}` : String(error);
  return /\b429\b|RESOURCE_EXHAUSTED|quota/i.test(text);
}

export async function GET(): Promise<Response> {
  const configured = Boolean(process.env.GOOGLE_GENERATIVE_AI_API_KEY?.trim());
  return json(
    {
      configured,
      model: process.env.GEMINI_MODEL?.trim() || DEFAULT_GEMINI_MODEL,
      message: configured ? "ready" : MISSING_KEY_MESSAGE,
    },
    200,
  );
}

export async function POST(req: Request): Promise<Response> {
  const apiKey = process.env.GOOGLE_GENERATIVE_AI_API_KEY?.trim();
  if (!apiKey) {
    return json({ error: MISSING_KEY_MESSAGE }, 503);
  }

  let messages: UIMessage[];
  try {
    const body = (await req.json()) as { messages?: UIMessage[] };
    messages = body.messages ?? [];
  } catch {
    return json({ error: "Could not read the chat request." }, 400);
  }

  const google = createGoogle({ apiKey });
  const modelId = (process.env.GEMINI_MODEL?.trim() || DEFAULT_GEMINI_MODEL) as Parameters<typeof google>[0];

  try {
    const result = streamText({
      model: google(modelId),
      instructions: buildSystemPrompt(),
      messages: await convertToModelMessages(messages),
    });

    return result.toUIMessageStreamResponse({
      onError: (error) => (isQuotaError(error) ? QUOTA_MESSAGE : "The assistant could not answer. Try again."),
    });
  } catch (error) {
    if (isQuotaError(error)) {
      return json({ error: QUOTA_MESSAGE }, 429);
    }
    return json({ error: "The assistant could not answer. Try again." }, 502);
  }
}
