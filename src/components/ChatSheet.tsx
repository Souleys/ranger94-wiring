import { useChat } from "@ai-sdk/react";
import type { UIMessage } from "ai";
import { DefaultChatTransport } from "ai";
import { useEffect, useMemo, useRef, useState } from "react";
import { HARNESS_RUNS, MAP_NODES } from "../data/wiring";
import type { MeterReading, ReadingDraft } from "../lib/readings";
import { parseReadingUtterance } from "../lib/proposed-reading";
import { testPlanSchema, type TestPlan } from "../lib/test-steps";
import { ProposedReadingCard, proposalFromPart } from "./ProposedReadingCard";
import type { ReadingPrefill } from "./ReadingForm";
import { TestStepCards } from "./TestStepCards";
import { clearChatHistory, loadChatHistory, saveChatHistory } from "../lib/garage-store";

export type ChatContext = {
  accessToken: string | null;
  selected: {
    nodeId: string | null;
    connectorId: string | null;
    harnessId: string | null;
    pin: string | null;
  };
  readings: MeterReading[];
  disabledBuiltins: string[];
  localSkills: {
    slug: string;
    title: string;
    when_to_use: string;
    body: string;
    enabled: boolean;
    overrides_builtin: string | null;
  }[];
};

type Props = {
  open: boolean;
  seed: string | null;
  context: ChatContext;
  onClose: () => void;
  onPickNode: (id: string) => void;
  onPickHarness: (id: string) => void;
  onLogReading: (prefill: ReadingPrefill) => void;
  onSaveReading: (draft: ReadingDraft) => Promise<MeterReading | void>;
  onSignIn: () => void;
  onSeedConsumed: () => void;
};

const TOKEN = /\[\[(node|harness):([a-z0-9-]+)\]\]/g;

function friendlyError(message: string | undefined): string {
  const text = message ?? "";
  if (/sign in to use the assistant/i.test(text)) return "Sign in to use the assistant";
  if (/assistant is private/i.test(text)) return "The assistant is private";
  if (/assistant not configured yet/i.test(text)) return "assistant not configured yet";
  if (/daily free limit reached/i.test(text) || /\b429\b/.test(text)) {
    return text.includes("PC model") ? text : "daily free limit reached, try again later";
  }
  return text || "The assistant could not answer. Try again.";
}

function loadByok(): { provider: "gemini" | "deepseek"; key: string } {
  try {
    const raw = localStorage.getItem("ranger-byok");
    const parsed = raw ? (JSON.parse(raw) as { provider?: string; key?: string }) : null;
    const provider = parsed?.provider === "deepseek" ? "deepseek" : "gemini";
    return { provider, key: parsed?.key?.trim() ?? "" };
  } catch {
    return { provider: "gemini", key: "" };
  }
}

function modelLabel(message: UIMessage): string | null {
  if (message.role !== "assistant") return null;
  const metadata = message.metadata;
  if (!metadata || typeof metadata !== "object" || !("label" in metadata)) return null;
  const label = (metadata as { label?: unknown }).label;
  return label === "PC model" || label === "DeepSeek" || label === "Gemini" ? label : null;
}

async function compressPhoto(file: File): Promise<File> {
  const bitmap = await createImageBitmap(file);
  const max = 1280;
  const scale = Math.min(1, max / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(bitmap.width * scale));
  canvas.height = Math.max(1, Math.round(bitmap.height * scale));
  const ctx = canvas.getContext("2d");
  if (!ctx) return file;
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.74));
  if (!blob) return file;
  return new File([blob], "photo.jpg", { type: "image/jpeg" });
}

function renderAssistantText(
  text: string,
  onPickNode: (id: string) => void,
  onPickHarness: (id: string) => void,
) {
  const parts: Array<{ kind: "text"; value: string } | { kind: "node" | "harness"; id: string }> = [];
  let last = 0;
  for (const match of text.matchAll(TOKEN)) {
    const index = match.index ?? 0;
    if (index > last) parts.push({ kind: "text", value: text.slice(last, index) });
    parts.push({ kind: match[1] as "node" | "harness", id: match[2] });
    last = index + match[0].length;
  }
  if (last < text.length) parts.push({ kind: "text", value: text.slice(last) });

  return parts.map((part, i) => {
    if (part.kind === "text") return <span key={i}>{part.value}</span>;
    if (part.kind === "node") {
      const node = MAP_NODES.find((n) => n.id === part.id);
      if (!node) return <span key={i}>{part.id}</span>;
      return (
        <button key={i} type="button" className="chat-link" onClick={() => onPickNode(node.id)}>
          {node.short}
        </button>
      );
    }
    const harness = HARNESS_RUNS.find((h) => h.id === part.id);
    if (!harness) return <span key={i}>{part.id}</span>;
    return (
      <button key={i} type="button" className="chat-link" onClick={() => onPickHarness(harness.id)}>
        {harness.name}
      </button>
    );
  });
}

function ReadingFallback({
  messages,
  onLogReading,
  onSaveReading,
}: {
  messages: UIMessage[];
  onLogReading: (prefill: ReadingPrefill) => void;
  onSaveReading: (draft: ReadingDraft) => Promise<MeterReading | void>;
}) {
  const lastUser = [...messages].reverse().find((message) => message.role === "user");
  const lastAssistant = [...messages].reverse().find((message) => message.role === "assistant");
  if (!lastUser || !lastAssistant) return null;
  const text = lastUser.parts
    .filter((part) => part.type === "text")
    .map((part) => part.text)
    .join(" ");
  const parsed = parseReadingUtterance(text);
  if (!parsed) return null;
  const hasCard = lastAssistant.parts.some((part) => part.type === "tool-propose_reading");
  if (hasCard) return null;
  return (
    <div className="banner">
      <p>The assistant did not open a reading card. Nothing was saved.</p>
      {parsed.ok ? (
        <ProposedReadingCard
          toolCallId={`fallback-${lastUser.id}`}
          proposal={parsed.reading}
          onSave={onSaveReading}
          onOpenForm={() =>
            onLogReading({
              target_type: parsed.reading.target_type,
              target_id: parsed.reading.target_id,
              label: parsed.label,
              pin: parsed.reading.pin,
              circuit: parsed.reading.circuit,
              measurement: parsed.reading.measurement,
              key_state: parsed.reading.key_state,
              probe_from: parsed.reading.probe_from,
              probe_to: parsed.reading.probe_to,
            })
          }
        />
      ) : (
        <p>{parsed.question}</p>
      )}
    </div>
  );
}

function planFromPart(part: { type: string; state?: string; input?: unknown; output?: unknown }): TestPlan | null {
  if (part.type !== "tool-present_test_steps") return null;
  const candidate = part.state === "output-available" ? part.output : part.input;
  const parsed = testPlanSchema.safeParse(candidate);
  return parsed.success ? parsed.data : null;
}

export function ChatSheet({
  open,
  seed,
  context,
  onClose,
  onPickNode,
  onPickHarness,
  onLogReading,
  onSaveReading,
  onSignIn,
  onSeedConsumed,
}: Props) {
  const [online, setOnline] = useState(() => (typeof navigator === "undefined" ? true : navigator.onLine));
  const [configured, setConfigured] = useState<boolean | null>(null);
  const [assistantAllowed, setAssistantAllowed] = useState<boolean | null>(null);
  const [byokProvider, setByokProvider] = useState<"gemini" | "deepseek">(() => loadByok().provider);
  const [byokKey, setByokKey] = useState(() => loadByok().key);
  const [byokDraft, setByokDraft] = useState("");
  const byokRef = useRef({ provider: byokProvider, key: byokKey });
  useEffect(() => {
    byokRef.current = { provider: byokProvider, key: byokKey };
  }, [byokProvider, byokKey]);
  const [input, setInput] = useState("");
  const [photo, setPhoto] = useState<File | null>(null);
  const speechOk = typeof window !== "undefined" && ("SpeechRecognition" in window || "webkitSpeechRecognition" in window);
  const cameraRef = useRef<HTMLInputElement>(null);
  const galleryRef = useRef<HTMLInputElement>(null);
  const scrollerRef = useRef<HTMLDivElement>(null);
  const contextRef = useRef(context);
  useEffect(() => {
    contextRef.current = context;
  }, [context]);

  const transport = useMemo(
    () =>
      new DefaultChatTransport({
        api: "/api/chat",
        prepareSendMessagesRequest: ({ messages, id, trigger, messageId }) => {
          const current = contextRef.current;
          return {
            body: {
              id,
              trigger,
              messageId,
              messages,
              accessToken: current.accessToken,
              selected: current.selected,
              readings: current.accessToken ? current.readings.slice(0, 20) : [],
              disabledBuiltins: current.disabledBuiltins,
              localSkills: current.localSkills,
            },
          };
        },
        fetch: async (input, init) => {
          const headers = new Headers(init?.headers);
          const token = contextRef.current.accessToken;
          if (token) headers.set("Authorization", `Bearer ${token}`);
          const byok = byokRef.current;
          if (byok.key) {
            headers.set("x-byok-provider", byok.provider);
            headers.set("x-byok-key", byok.key);
          }
          const response = await fetch(input, { ...init, headers });
          if (!response.ok) {
            const body = (await response.clone().json().catch(() => null)) as { error?: string } | null;
            throw new Error(body?.error || `Request failed (${response.status})`);
          }
          return response;
        },
      }),
    [],
  );

  const { messages, sendMessage, status, error, clearError, stop, setMessages } = useChat({
    transport,
    messages: loadChatHistory() as UIMessage[],
  });

  useEffect(() => {
    saveChatHistory(messages);
  }, [messages]);

  useEffect(() => {
    const on = () => setOnline(true);
    const off = () => setOnline(false);
    window.addEventListener("online", on);
    window.addEventListener("offline", off);
    return () => {
      window.removeEventListener("online", on);
      window.removeEventListener("offline", off);
    };
  }, []);

  useEffect(() => {
    if (!open || !online) return;
    let cancelled = false;
    const token = context.accessToken;
    fetch("/api/chat", token ? { headers: { Authorization: `Bearer ${token}` } } : undefined)
      .then(async (res) => {
        const body = (await res.json()) as { configured?: boolean; assistantAllowed?: boolean };
        if (!cancelled) {
          setConfigured(Boolean(body.configured));
          setAssistantAllowed(token ? body.assistantAllowed === true : null);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setConfigured(false);
          setAssistantAllowed(null);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [open, online, context.accessToken]);

  useEffect(() => {
    scrollerRef.current?.scrollTo({ top: scrollerRef.current.scrollHeight });
  }, [messages, status]);

  const busy = status === "submitted" || status === "streaming";
  const signedIn = Boolean(context.accessToken);
  const ownerReady = signedIn && assistantAllowed === true;
  const byokReady = byokKey.length >= 8;
  const blocked = !online || (!ownerReady && !byokReady) || (ownerReady && configured === false);

  useEffect(() => {
    if (!open || !seed || configured !== true || blocked || busy) return;
    const text = seed;
    onSeedConsumed();
    void sendMessage({ text });
  }, [open, seed, configured, blocked, busy, onSeedConsumed, sendMessage]);

  if (!open) return null;

  async function submit(textOverride?: string) {
    const text = (textOverride ?? input).trim();
    if ((!text && !photo) || busy || blocked) return;
    clearError();
    const files = photo
      ? (() => {
          const transfer = new DataTransfer();
          transfer.items.add(photo);
          return transfer.files;
        })()
      : undefined;
    setInput("");
    setPhoto(null);
    await sendMessage({ text: text || "What is in this photo?", files });
  }

  async function onFile(file: File | undefined) {
    if (!file) return;
    setPhoto(await compressPhoto(file));
  }

  return (
    <div className="chat-sheet" role="dialog" aria-modal="true" aria-label="Wiring assistant">
      <header className="chat-head">
        <div>
          <strong>Wiring assistant</strong>
          <div className="muted">Answers only from this app's verified data</div>
        </div>
        <div className="chip-row">
          <button
            type="button"
            className="btn quiet"
            onClick={() => {
              setMessages([]);
              clearChatHistory();
            }}
          >
            Clear
          </button>
          <button type="button" className="btn quiet" onClick={onClose}>
            Close
          </button>
        </div>
      </header>

      <div className="chat-log" ref={scrollerRef}>
        {!online ? <p className="banner">Chat needs internet. The wiring pages still work offline.</p> : null}
        {online && configured === false ? <p className="banner">assistant not configured yet</p> : null}
        {online && !signedIn && !byokReady ? (
          <div className="banner">
            <p>Sign in to use the assistant</p>
            <button type="button" className="btn" onClick={onSignIn}>
              Sign in
            </button>
          </div>
        ) : null}
        {online && signedIn && assistantAllowed === false && !byokReady ? <p className="banner">The assistant is private</p> : null}
        {!ownerReady ? (
          <div className="byok-panel">
            <strong>Use your own API key</strong>
            <p className="muted">
              The key stays in this browser. Gemini keys come from{" "}
              <a href="https://aistudio.google.com/apikey" target="_blank" rel="noreferrer">Google AI Studio</a>
              {" "}and have a free tier. DeepSeek keys come from the{" "}
              <a href="https://platform.deepseek.com/api_keys" target="_blank" rel="noreferrer">DeepSeek platform</a>.
            </p>
            <label className="field">
              <span>Provider</span>
              <select value={byokProvider} onChange={(event) => setByokProvider(event.target.value as "gemini" | "deepseek")}>
                <option value="gemini">Gemini (gemini-3.5-flash)</option>
                <option value="deepseek">DeepSeek (deepseek-flash)</option>
              </select>
            </label>
            <label className="field">
              <span>API key</span>
              <input
                type="password"
                autoComplete="off"
                value={byokDraft}
                onChange={(event) => setByokDraft(event.target.value)}
                placeholder={byokKey ? "Key saved in this browser" : "Paste your API key"}
              />
            </label>
            <div className="chip-row">
              <button
                type="button"
                className="btn"
                disabled={byokDraft.trim().length < 8}
                onClick={() => {
                  const key = byokDraft.trim();
                  localStorage.setItem("ranger-byok", JSON.stringify({ provider: byokProvider, key }));
                  setByokKey(key);
                  setByokDraft("");
                }}
              >
                Save key
              </button>
              <button
                type="button"
                className="btn quiet"
                disabled={!byokKey}
                onClick={() => {
                  localStorage.removeItem("ranger-byok");
                  setByokKey("");
                  setByokDraft("");
                }}
              >
                Remove key
              </button>
            </div>
          </div>
        ) : null}
        {messages.length === 0 && online && (ownerReady || byokReady) ? (
          <p className="muted">
            Ask how to test a connector, pin, or symptom. You can also say “save 12.4 volts at EDIS pin 8”. Nothing is stored until you tap Save.
          </p>
        ) : null}
        {messages.map((message) => (
          <article key={message.id} className={message.role === "user" ? "bubble user" : "bubble assistant"}>
            {modelLabel(message) ? <div className="model-label">{modelLabel(message)}</div> : null}
            {message.parts.map((part, index) => {
              if (part.type === "text") {
                return (
                  <div key={index} className="bubble-text">
                    {message.role === "assistant"
                      ? renderAssistantText(part.text, onPickNode, onPickHarness)
                      : part.text}
                  </div>
                );
              }
              if (part.type === "file" && part.mediaType?.startsWith("image/")) {
                return <img key={index} className="chat-photo" src={part.url} alt={part.filename || "Attached photo"} />;
              }
              const plan = planFromPart(part as { type: string; state?: string; input?: unknown; output?: unknown });
              if (plan) {
                return <TestStepCards key={index} plan={plan} onLog={onLogReading} />;
              }
              const proposal = proposalFromPart(part as { type: string; state?: string; input?: unknown; output?: unknown });
              if (proposal) {
                const toolCallId = "toolCallId" in part && typeof part.toolCallId === "string" ? part.toolCallId : `${message.id}-${index}`;
                return (
                  <ProposedReadingCard
                    key={toolCallId}
                    toolCallId={toolCallId}
                    proposal={proposal}
                    onSave={onSaveReading}
                    onOpenForm={() =>
                      onLogReading({
                        target_type: proposal.target_type,
                        target_id: proposal.target_id,
                        label: proposal.point,
                        pin: proposal.pin,
                        circuit: proposal.circuit,
                        measurement: proposal.measurement,
                        key_state: proposal.key_state,
                        probe_from: proposal.probe_from,
                        probe_to: proposal.probe_to,
                      })
                    }
                  />
                );
              }
              return null;
            })}
          </article>
        ))}
        {busy ? <p className="muted">Looking up verified data…</p> : null}
        {error ? <p className="banner">{friendlyError(error.message)}</p> : null}
        {!busy && messages.length > 0 ? (
          <ReadingFallback messages={messages} onLogReading={onLogReading} onSaveReading={onSaveReading} />
        ) : null}
      </div>

      <form
        className="chat-compose"
        onSubmit={(event) => {
          event.preventDefault();
          void submit();
        }}
      >
        {photo ? (
          <div className="photo-chip">
            <span>Photo attached</span>
            <button type="button" className="btn quiet" onClick={() => setPhoto(null)}>
              Remove
            </button>
          </div>
        ) : null}
        <div className="chat-actions">
          <button type="button" className="btn" disabled={blocked || busy} onClick={() => cameraRef.current?.click()}>
            Camera
          </button>
          <button type="button" className="btn" disabled={blocked || busy} onClick={() => galleryRef.current?.click()}>
            Gallery
          </button>
          {busy ? (
            <button type="button" className="btn quiet" onClick={() => stop()}>
              Stop
            </button>
          ) : null}
        </div>
        <input
          ref={cameraRef}
          type="file"
          accept="image/*"
          capture="environment"
          hidden
          onChange={(event) => {
            void onFile(event.target.files?.[0]);
            event.target.value = "";
          }}
        />
        <input
          ref={galleryRef}
          type="file"
          accept="image/*"
          hidden
          onChange={(event) => {
            void onFile(event.target.files?.[0]);
            event.target.value = "";
          }}
        />
        <div className="chat-input-row">
          <input
            value={input}
            onChange={(event) => setInput(event.target.value)}
            placeholder="Ask how to test a pin, circuit, or symptom"
            disabled={blocked || busy}
          />
          <button
            type="button"
            className="btn"
            disabled={blocked || busy || !speechOk}
            onClick={() => {
              const Ctor = (window as Window & { SpeechRecognition?: new () => { start: () => void; onresult: ((event: { results: { [index: number]: { [index: number]: { transcript: string } } } }) => void) | null }; webkitSpeechRecognition?: new () => { start: () => void; onresult: ((event: { results: { [index: number]: { [index: number]: { transcript: string } } } }) => void) | null } }).SpeechRecognition
                || (window as Window & { webkitSpeechRecognition?: new () => { start: () => void; onresult: ((event: { results: { [index: number]: { [index: number]: { transcript: string } } } }) => void) | null } }).webkitSpeechRecognition;
              if (!Ctor) return;
              const recognition = new Ctor();
              recognition.onresult = (event) => {
                const text = event.results[0]?.[0]?.transcript ?? "";
                if (text) setInput((current) => (current ? `${current} ${text}` : text));
              };
              recognition.start();
            }}
          >
            Dictate
          </button>
          <button type="submit" className="btn primary" disabled={blocked || busy || (!input.trim() && !photo)}>
            Send
          </button>
        </div>
      </form>
    </div>
  );
}
