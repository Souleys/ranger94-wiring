import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport } from "ai";
import { useEffect, useMemo, useRef, useState } from "react";
import { HARNESS_RUNS, MAP_NODES } from "../data/wiring";

type Props = {
  open: boolean;
  onClose: () => void;
  onPickNode: (id: string) => void;
  onPickHarness: (id: string) => void;
};

const TOKEN = /\[\[(node|harness):([a-z0-9-]+)\]\]/g;

function friendlyError(message: string | undefined): string {
  const text = message ?? "";
  if (/assistant not configured yet/i.test(text)) return "assistant not configured yet";
  if (/daily free limit reached/i.test(text) || /\b429\b/.test(text)) {
    return "daily free limit reached, try again later";
  }
  return text || "The assistant could not answer. Try again.";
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

export function ChatSheet({ open, onClose, onPickNode, onPickHarness }: Props) {
  const [online, setOnline] = useState(() => (typeof navigator === "undefined" ? true : navigator.onLine));
  const [configured, setConfigured] = useState<boolean | null>(null);
  const [input, setInput] = useState("");
  const [photo, setPhoto] = useState<File | null>(null);
  const cameraRef = useRef<HTMLInputElement>(null);
  const galleryRef = useRef<HTMLInputElement>(null);
  const scrollerRef = useRef<HTMLDivElement>(null);

  const transport = useMemo(
    () =>
      new DefaultChatTransport({
        api: "/api/chat",
        fetch: async (input, init) => {
          const response = await fetch(input, init);
          if (!response.ok) {
            const body = (await response.clone().json().catch(() => null)) as { error?: string } | null;
            throw new Error(body?.error || `Request failed (${response.status})`);
          }
          return response;
        },
      }),
    [],
  );

  const { messages, sendMessage, status, error, clearError, stop } = useChat({ transport });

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
    fetch("/api/chat")
      .then(async (res) => {
        const body = (await res.json()) as { configured?: boolean };
        if (!cancelled) setConfigured(Boolean(body.configured));
      })
      .catch(() => {
        if (!cancelled) setConfigured(false);
      });
    return () => {
      cancelled = true;
    };
  }, [open, online]);

  useEffect(() => {
    scrollerRef.current?.scrollTo({ top: scrollerRef.current.scrollHeight });
  }, [messages, status]);

  if (!open) return null;

  const busy = status === "submitted" || status === "streaming";
  const blocked = !online || configured === false;

  async function submit() {
    const text = input.trim();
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
        <button type="button" className="btn quiet" onClick={onClose}>
          Close
        </button>
      </header>

      <div className="chat-log" ref={scrollerRef}>
        {!online ? <p className="banner">Chat needs internet. The wiring pages still work offline.</p> : null}
        {online && configured === false ? <p className="banner">assistant not configured yet</p> : null}
        {messages.length === 0 && online && configured !== false ? (
          <p className="muted">
            Ask about a connector, pin, wire color, fuse, or ground. You can attach a photo from the camera or gallery.
          </p>
        ) : null}
        {messages.map((message) => (
          <article key={message.id} className={message.role === "user" ? "bubble user" : "bubble assistant"}>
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
              return null;
            })}
          </article>
        ))}
        {busy ? <p className="muted">Looking up verified data…</p> : null}
        {error ? <p className="banner">{friendlyError(error.message)}</p> : null}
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
            placeholder="Ask about a pin, color, or connector"
            disabled={blocked || busy}
          />
          <button type="submit" className="btn primary" disabled={blocked || busy || (!input.trim() && !photo)}>
            Send
          </button>
        </div>
      </form>
    </div>
  );
}
