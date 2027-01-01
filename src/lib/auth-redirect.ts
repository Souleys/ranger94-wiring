import { supabase } from "./supabase";

const AUTH_QUERY_KEYS = ["code", "error", "error_code", "error_description", "type", "sb_flow_id"];

export function friendlyAuthError(error: { message?: string; status?: number; code?: string } | string): string {
  const text = typeof error === "string" ? error : `${error.code ?? ""} ${error.message ?? ""}`.trim();
  const status = typeof error === "string" ? undefined : error.status;
  if (
    status === 429 ||
    /rate limit|over_email_send_rate_limit|over_request_rate_limit|only request this after|email rate limit/i.test(text)
  ) {
    return "Too many sign-in emails. The default mail sender only allows a few messages per hour. Wait and try again.";
  }
  if (/expired|otp_expired/i.test(text)) {
    return "That sign-in link or code is invalid or expired. Request a new email.";
  }
  if (/email not confirmed|email_not_confirmed/i.test(text)) {
    return "Confirm your email first. Open the confirmation link, then sign in here with your password.";
  }
  if (/invalid login credentials|invalid_credentials/i.test(text)) {
    return "Wrong email or password.";
  }
  if (/password should be at least|password.*least/i.test(text)) {
    return "Use a password with at least 6 characters.";
  }
  if (/user already registered|already been registered/i.test(text)) {
    return "That email already has an account. Sign in with your password.";
  }
  return text || "Sign-in failed.";
}

export function isStandaloneApp(): boolean {
  if (typeof window === "undefined") return false;
  const media = window.matchMedia?.("(display-mode: standalone)").matches;
  const iosStandalone = "standalone" in navigator && Boolean((navigator as Navigator & { standalone?: boolean }).standalone);
  return Boolean(media || iosStandalone);
}

function currentAuthParams(href = window.location.href): URLSearchParams {
  const url = new URL(href);
  const hash = url.hash.startsWith("#") ? url.hash.slice(1) : url.hash;
  const params = new URLSearchParams(hash);
  for (const [key, value] of url.searchParams.entries()) {
    if (!params.has(key)) params.set(key, value);
  }
  return params;
}

export function hasAuthCallbackInUrl(href = window.location.href): boolean {
  const params = currentAuthParams(href);
  return (
    params.has("access_token") ||
    params.has("refresh_token") ||
    params.has("error") ||
    params.has("error_description") ||
    params.has("error_code") ||
    AUTH_QUERY_KEYS.some((key) => params.has(key))
  );
}

export function cleanAuthParamsFromUrl() {
  const url = new URL(window.location.href);
  for (const key of AUTH_QUERY_KEYS) url.searchParams.delete(key);
  url.hash = "";
  const next = `${url.pathname}${url.search}` || "/";
  window.history.replaceState(window.history.state, "", next);
}

export async function consumeAuthRedirect(): Promise<{
  fromLink: boolean;
  signedIn: boolean;
  email: string | null;
  error: string | null;
}> {
  const fromLink = hasAuthCallbackInUrl();
  const params = currentAuthParams();
  const initialized = await supabase.auth.initialize();

  if (fromLink && (params.get("error") || params.get("error_description") || params.get("error_code"))) {
    cleanAuthParamsFromUrl();
    const { data } = await supabase.auth.getSession();
    return {
      fromLink,
      signedIn: Boolean(data.session),
      email: data.session?.user.email ?? null,
      error: friendlyAuthError(params.get("error_description") || params.get("error") || "otp_expired"),
    };
  }

  const accessToken = params.get("access_token");
  const refreshToken = params.get("refresh_token");
  if (fromLink && accessToken && refreshToken) {
    const { data, error } = await supabase.auth.setSession({
      access_token: accessToken,
      refresh_token: refreshToken,
    });
    cleanAuthParamsFromUrl();
    if (error) {
      return { fromLink, signedIn: false, email: null, error: friendlyAuthError(error) };
    }
    return {
      fromLink,
      signedIn: Boolean(data.session),
      email: data.session?.user.email ?? null,
      error: null,
    };
  }

  const { data } = await supabase.auth.getSession();
  if (fromLink) cleanAuthParamsFromUrl();
  if (initialized.error) {
    return {
      fromLink,
      signedIn: Boolean(data.session),
      email: data.session?.user.email ?? null,
      error: friendlyAuthError(initialized.error),
    };
  }
  return {
    fromLink,
    signedIn: Boolean(data.session),
    email: data.session?.user.email ?? null,
    error: null,
  };
}
