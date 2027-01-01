import assert from "node:assert/strict";
import { createServer } from "node:http";
import {
  failureMessage,
  isBusyError,
  isContextError,
  isQuotaError,
  localBaseUrl,
  providerStatus,
  readDeepSeekConfig,
  readLocalConfig,
  shouldTryLighterGemini,
} from "../server/chat-providers.ts";
import { buildLocalSystemPrompt, estimateTokens } from "../src/lib/local-grounding.ts";
import { buildSystemPrompt } from "../src/lib/grounding.ts";

assert.equal(localBaseUrl("https://pc.example.ts.net/v1/"), "https://pc.example.ts.net/v1");
assert.equal(localBaseUrl("https://pc.example.ts.net"), "https://pc.example.ts.net/v1");

assert.equal(readLocalConfig({ LOCAL_LLM_URL: "https://pc.example.ts.net/v1" }), null);
assert.deepEqual(
  readLocalConfig({
    LOCAL_LLM_URL: "https://pc.example.ts.net/v1",
    LOCAL_LLM_KEY: "secret-key",
    LOCAL_LLM_MODEL: "llama3.1:8b",
  }),
  { baseUrl: "https://pc.example.ts.net/v1", apiKey: "secret-key", model: "llama3.1:8b" },
);

const status = providerStatus({
  LOCAL_LLM_URL: "https://pc.example.ts.net/v1",
  LOCAL_LLM_KEY: "secret-key",
  LOCAL_LLM_MODEL: "llama3.1:8b",
  GOOGLE_GENERATIVE_AI_API_KEY: "gemini-secret",
});
assert.equal(status.configured, true);
assert.equal(status.providers.local.configured, true);
assert.equal(status.providers.local.model, "llama3.1:8b");
assert.equal(status.providers.gemini.configured, true);
assert.equal(JSON.stringify(status).includes("secret-key"), false);
assert.equal(JSON.stringify(status).includes("gemini-secret"), false);
assert.equal(JSON.stringify(status).includes("pc.example.ts.net"), false);

assert.equal(readDeepSeekConfig({}), null);
assert.deepEqual(readDeepSeekConfig({ DEEPSEEK_API_KEY: "deepseek-secret" }), {
  apiKey: "deepseek-secret",
  model: "deepseek-flash",
});
const deepseekStatus = providerStatus({ DEEPSEEK_API_KEY: "deepseek-secret" });
assert.equal(deepseekStatus.configured, true);
assert.equal(deepseekStatus.providers.deepseek.configured, true);
assert.equal(deepseekStatus.providers.deepseek.model, "deepseek-flash");
assert.equal(deepseekStatus.providers.local.configured, false);
assert.equal(JSON.stringify(deepseekStatus).includes("deepseek-secret"), false);

const localPrompt = buildLocalSystemPrompt({
  query: "What wire color is PCM pin 1?",
  selected: { nodeId: "pcm", connectorId: "pcm", harnessId: null, pin: "1" },
  extraContext: "SAVED READINGS: the user is not signed in. Do not use or invent meter readings.",
  reservedTokens: 900,
});
assert.match(localPrompt.prompt, /PCM C279 pin 1 \| YEL/);
assert.match(localPrompt.prompt, /not verified in this app's data/);
assert.equal(localPrompt.prompt.includes("VERIFIED DATA JSON"), false);
assert.ok(localPrompt.estimatedTokens <= 6000, `local prompt estimate ${localPrompt.estimatedTokens}`);
assert.ok(estimateTokens(buildSystemPrompt()) > 20000);

assert.equal(providerStatus({}).configured, false);
assert.equal(isQuotaError(new Error("429 RESOURCE_EXHAUSTED quota")), true);
assert.equal(isBusyError(new Error("503 This model is currently experiencing high demand")), true);
assert.equal(shouldTryLighterGemini(new Error("503 high demand")), true);
assert.equal(shouldTryLighterGemini(new Error("bad request")), false);
assert.equal(isContextError(new Error("400 the prompt is longer than the context length currently available to the model")), true);
assert.match(
  failureMessage(new Error("offline"), { local: true, deepseek: false, gemini: true }),
  /PC model, DeepSeek, and Gemini were unavailable/,
);

function listen(server) {
  return new Promise((resolve) => {
    server.listen(0, "127.0.0.1", () => {
      const address = server.address();
      resolve(address.port);
    });
  });
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    req.on("data", (chunk) => chunks.push(chunk));
    req.on("end", () => resolve(Buffer.concat(chunks).toString("utf8")));
    req.on("error", reject);
  });
}

const server = createServer(async (req, res) => {
  const auth = req.headers.authorization;
  if (auth !== "Bearer test-local-key") {
    res.writeHead(401);
    res.end("no");
    return;
  }
  if (req.url === "/v1/models") {
    res.writeHead(200, { "content-type": "application/json" });
    res.end(JSON.stringify({ data: [{ id: "llama3.1:8b" }] }));
    return;
  }
  if (req.url === "/v1/chat/completions" && req.method === "POST") {
    await readBody(req);
    res.writeHead(200, { "content-type": "text/event-stream" });
    res.write(
      `data: ${JSON.stringify({
        id: "chatcmpl-test",
        object: "chat.completion.chunk",
        created: 1,
        model: "llama3.1:8b",
        choices: [{ index: 0, delta: { role: "assistant", content: "CKP is on the verified pin table." }, finish_reason: null }],
      })}\n\n`,
    );
    res.write(
      `data: ${JSON.stringify({
        id: "chatcmpl-test",
        object: "chat.completion.chunk",
        created: 1,
        model: "llama3.1:8b",
        choices: [{ index: 0, delta: {}, finish_reason: "stop" }],
      })}\n\n`,
    );
    res.write("data: [DONE]\n\n");
    res.end();
    return;
  }
  res.writeHead(404);
  res.end("missing");
});

const port = await listen(server);
const previous = {
  LOCAL_LLM_URL: process.env.LOCAL_LLM_URL,
  LOCAL_LLM_KEY: process.env.LOCAL_LLM_KEY,
  LOCAL_LLM_MODEL: process.env.LOCAL_LLM_MODEL,
  GOOGLE_GENERATIVE_AI_API_KEY: process.env.GOOGLE_GENERATIVE_AI_API_KEY,
};

process.env.LOCAL_LLM_URL = `http://127.0.0.1:${port}/v1`;
process.env.LOCAL_LLM_KEY = "test-local-key";
process.env.LOCAL_LLM_MODEL = "llama3.1:8b";
delete process.env.GOOGLE_GENERATIVE_AI_API_KEY;

try {
  const { GET, POST } = await import("../server/chat.ts");
  const getResponse = await GET();
  const getBody = await getResponse.json();
  assert.equal(getBody.configured, true);
  assert.equal(getBody.providers.local.model, "llama3.1:8b");
  assert.equal(getBody.providers.deepseek.configured, false);
  assert.equal(JSON.stringify(getBody).includes("test-local-key"), false);

  const bogusKey = "bogus-byok-key-not-real";
  const byok = await POST(
    new Request("http://localhost/api/chat", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-byok-provider": "gemini",
        "x-byok-key": bogusKey,
      },
      body: JSON.stringify({
        messages: [{ id: "byok", role: "user", parts: [{ type: "text", text: "hello" }] }],
      }),
    }),
  );
  const byokBody = await byok.text();
  assert.equal(byok.status, 502);
  assert.equal(byokBody.includes(bogusKey), false);
  assert.match(byokBody, /API key was rejected|could not answer with that key|quota|busy/);
  assert.equal(byokBody.includes("PC model"), false);

  const anonymous = await POST(
    new Request("http://localhost/api/chat", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        messages: [{ id: "u1", role: "user", parts: [{ type: "text", text: "Where is the CKP sensor?" }] }],
      }),
    }),
  );
  const anonymousBody = await anonymous.json();
  assert.equal(anonymous.status, 401);
  assert.match(anonymousBody.error, /Sign in to use the assistant/);

  const fake = await POST(
    new Request("http://localhost/api/chat", {
      method: "POST",
      headers: { "content-type": "application/json", authorization: "Bearer not-a-real-session" },
      body: JSON.stringify({
        messages: [{ id: "u2", role: "user", parts: [{ type: "text", text: "hello" }] }],
      }),
    }),
  );
  assert.equal(fake.status, 401);

  const previousAllow = process.env.ALLOWED_USER_IDS;
  delete process.env.ALLOWED_USER_IDS;
  const closed = await GET();
  const closedBody = await closed.json();
  assert.equal(JSON.stringify(closedBody).includes("ALLOWED_USER_IDS"), false);
  assert.equal("assistantAllowed" in closedBody, false);
  if (previousAllow === undefined) delete process.env.ALLOWED_USER_IDS;
  else process.env.ALLOWED_USER_IDS = previousAllow;
} finally {
  server.close();
  for (const [key, value] of Object.entries(previous)) {
    if (value === undefined) delete process.env[key];
    else process.env[key] = value;
  }
}

console.log("chat provider checks passed");
