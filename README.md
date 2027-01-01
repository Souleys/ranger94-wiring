# 1994 Ford Ranger 4.0L wiring

Mobile-first installable PWA for a US 1994 Ford Ranger 4.0L (EEC-IV). It shows the harness map, connector pinouts, circuits, fuses, grounds, specs, and a chat assistant that answers from the same verified data.

Wire colors, pins, circuits, locations, and specs are copied from the source wiring page and its cited references, including Operation CHARM. Nothing in those tables was invented. If a fact is not in the app data, the assistant says `not verified in this app's data`.

## Local development

```bash
npm install
npm run dev
```

Production build:

```bash
npm run build
```

Output directory: `dist`

## Environment variables

Copy `.env.example` for local use. On Vercel, set these in the project settings. Never commit a real Gemini key.

- `GOOGLE_GENERATIVE_AI_API_KEY` — Google AI Studio key for the chat route. If it is missing, chat shows `assistant not configured yet`.
- `GEMINI_MODEL` — optional model override. Default: `gemini-3.5-flash`.
- `VITE_SUPABASE_URL` — Supabase project URL. The public URL is also the built-in default.
- `VITE_SUPABASE_PUBLISHABLE_KEY` — Supabase publishable key. The public key is also the built-in default. Do not use a service role key in this app.

## Supabase auth

Sign-in uses an email one-time code. In the Supabase Auth email templates for Confirm signup and Magic Link, include `{{ .Token }}` so the message contains the 6-digit code. A link-only template will not work with the code field in the installed app.

Readings and user skills sync only after sign-in. Row Level Security keeps each signed-in user limited to their own rows.

## Deploy

Vercel framework preset: Vite. Build command: `npm run build`. Output directory: `dist`. `/api/chat` is a Node.js serverless function.
