# 1994 Ford Ranger 4.0L wiring

Mobile-first installable PWA of the US 1994 Ranger 4.0L (EEC-IV) wiring map. Connector pins, wire colors, circuits, fuses, grounds, splices, specs, DTCs, and vacuum notes are copied from the verified source page. Nothing in those tables was invented.

## Build

```bash
npm install
npm run build
```

Output directory: `dist`

Local preview:

```bash
npm run dev
```

## Chat assistant

The chat uses Google Gemini directly through `@ai-sdk/google`. It does not use the Vercel AI Gateway.

Set these on the Vercel project (never commit a real key):

- `GOOGLE_GENERATIVE_AI_API_KEY` — Google AI Studio key
- `GEMINI_MODEL` — optional override. Default: `gemini-3.5-flash`

If the key is missing, the chat shows `assistant not configured yet`. A free-tier quota response (HTTP 429) shows `daily free limit reached, try again later`.

The assistant is instructed to answer wire colors, pins, circuits, locations, and specs only from this app's verified data, and to say `not verified in this app's data` when a fact is not in that data. Replies can include map links that highlight a connector or harness.

Static pages work offline. Chat needs internet.

## Meter readings

Readings save on the phone first, then sync to Supabase when you are signed in and online. Sign-in uses an email code, not a magic link.

The client reads `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY`. The public project URL and publishable key are also the built-in defaults.

## Skills

Built-in assistant procedures live in `skills/`, one markdown file per skill. `npm run build` loads them into the app. The chat request selects matching skills and does not paste every skill body into every prompt.

Signed-in users can add their own skills in the Skills screen. Those rows are stored in Supabase `assistant_skills`. A user skill with `overrides_builtin` replaces that built-in skill.

Guided tests open from **How to test this**. Expected values come only from this app's verified data. If a value is not in that data, the step says `expected value not verified in this app's data` and labels any general principle as general guidance.

## Deploy

Vercel: import the repo. The Vite build writes `dist`, and `/api/chat` is the serverless route.
