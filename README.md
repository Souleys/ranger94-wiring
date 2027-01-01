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

- `GOOGLE_GENERATIVE_AI_API_KEY` — Google AI Studio key for the chat route. Chat still works without it when the local model or DeepSeek is configured. If none of those providers is configured, chat shows `assistant not configured yet`.
- `GEMINI_MODEL` — optional model override. Default: `gemini-3.5-flash`.
- `GEMINI_FALLBACK_MODEL` — optional lighter Gemini model used when the primary model hits a quota error or a 503. Default: `gemini-3.5-flash-lite`.
- `LOCAL_LLM_URL` — optional OpenAI-compatible base URL, for example `https://your-machine.ts.net/v1`. A URL without `/v1` gets `/v1` appended.
- `LOCAL_LLM_KEY` — bearer token for that local endpoint. Never commit a real key.
- `LOCAL_LLM_MODEL` — model name the local server expects, for example `qwen3.5:9b`.
- `DEEPSEEK_API_KEY` — DeepSeek API key. Used after the PC model and before Gemini. The OpenAI-compatible base URL is `https://api.deepseek.com`.
- `DEEPSEEK_MODEL` — optional DeepSeek model. Default: `deepseek-flash`.
- `ALLOWED_USER_IDS` — comma-separated Supabase user ids that may use the owner's assistant providers. If it is unset, those owner providers are not used. Anyone else can paste their own Gemini or DeepSeek key in chat. That key stays in the browser and is sent only for that request.
- `VITE_SUPABASE_URL` — Supabase project URL. The public URL is also the built-in default.
- `VITE_SUPABASE_PUBLISHABLE_KEY` — Supabase publishable key. The public key is also the built-in default. Do not use a service role key in this app.

Provider order is PC model, then DeepSeek, then Gemini, then the lighter Gemini model. When `LOCAL_LLM_URL`, `LOCAL_LLM_KEY`, and `LOCAL_LLM_MODEL` are all set, chat tries that model first. It checks the local `/models` endpoint with a 4 second timeout, so a PC that is off does not stall the request. The local model receives a compact prompt and only the verified rows that match the question, kept near 6,000 input tokens so it fits an 8,192-token Ollama context. A local 400 or context-length error falls through immediately. If the local model is unreachable or fails before an answer starts, chat tries DeepSeek when `DEEPSEEK_API_KEY` is set. DeepSeek and Gemini receive the full verified dataset. If Gemini hits a quota error or a 503, chat tries the lighter Gemini model. The chat bubble shows `PC model`, `DeepSeek`, or `Gemini` for the model that answered. `GET /api/chat` reports which providers are configured and does not return keys or the local URL.

## Supabase auth

Sign in inside the app with email and password. Creating an account sends a confirmation email. Open that link, then sign in with the password. A new account does not get the owner's assistant providers. The owner's assistant answers only for a signed-in user whose id is in `ALLOWED_USER_IDS`. Anyone else can use their own Gemini or DeepSeek key.

If you already signed in with an email link in the browser, open Account and save a password. Use that password in the installed app.

The email link remains a secondary option. Default templates contain a link, not a 6-digit code. An installed app may not receive a session created by a link that opened in the browser. The app re-checks the session when it becomes visible again.

In Supabase URL configuration, set the Site URL to the live app origin and add that origin to Redirect URLs, including `https://ranger94-wiring.vercel.app/` and `http://localhost:5173/` for local testing.

Readings and photos stay on the device. They sync to Supabase only for the owner account. Other signed-in users see "Saved on this device only" and can still export a CSV. Row Level Security blocks every other account from reading or writing those rows and photos.

## Deploy

Vercel framework preset: Vite. Build command: `npm run build`. Output directory: `dist`. The build bundles `/api/chat` into one Node ESM file so Vercel can load it.
