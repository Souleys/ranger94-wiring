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

Sign in inside the app with email and password. Creating an account sends the default confirmation email. Open that link in any browser, then return to the app and sign in with the password. A confirmation link does not have to open inside the installed app.

If you already signed in with an email link in the browser, open Account and save a password. Use that password in the installed app.

The email link remains a secondary option. Default templates contain a link, not a 6-digit code. An installed app may not receive a session created by a link that opened in the browser. The app re-checks the session when it becomes visible again.

In Supabase URL configuration, set the Site URL to the live app origin and add that origin to Redirect URLs, including `https://ranger94-wiring.vercel.app/` and `http://localhost:5173/` for local testing.

Readings stay on the phone until sign-in completes, then they sync. Row Level Security keeps each signed-in user limited to their own rows.

## Deploy

Vercel framework preset: Vite. Build command: `npm run build`. Output directory: `dist`. The build bundles `/api/chat` into one Node ESM file so Vercel can load it.
