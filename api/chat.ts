import { createGoogle } from "@ai-sdk/google";
import {
  APICallError,
  convertToModelMessages,
  stepCountIs,
  streamText,
  tool,
  type UIMessage,
} from "ai";
import { buildSystemPrompt, DEFAULT_GEMINI_MODEL } from "../src/lib/grounding";
import { testPlanSchema } from "../src/lib/test-steps";

export const maxDuration = 60;

const QUOTA_MESSAGE = "daily free limit reached, try again later";
const MISSING_KEY_MESSAGE = "assistant not configured yet";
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
};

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

async function verifiedUser(token: string | undefined): Promise<boolean> {
  if (!token) return false;
  const response = await fetch(`${SUPABASE_URL}/auth/v1/user`, {
    headers: {
      apikey: SUPABASE_KEY,
      Authorization: `Bearer ${token}`,
    },
  });
  return response.ok;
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

async function readingsContext(body: ChatBody): Promise<string> {
  const signedIn = await verifiedUser(body.accessToken);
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

  let body: ChatBody;
  try {
    body = (await req.json()) as ChatBody;
  } catch {
    return json({ error: "Could not read the chat request." }, 400);
  }

  const messages = body.messages ?? [];
  const google = createGoogle({ apiKey });
  const modelId = (process.env.GEMINI_MODEL?.trim() || DEFAULT_GEMINI_MODEL) as Parameters<typeof google>[0];
  const extra = await readingsContext(body);

  try {
    const result = streamText({
      model: google(modelId),
      instructions: buildSystemPrompt(extra),
      messages: await convertToModelMessages(messages),
      stopWhen: stepCountIs(4),
      tools: {
        present_test_steps: tool({
          description:
            "Show guided meter test steps as cards. Use this for any how-to-test request or symptom diagnosis that needs measurements.",
          inputSchema: testPlanSchema,
          execute: async (plan) => plan,
        }),
      },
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
