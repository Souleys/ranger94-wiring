import { useState } from "react";
import { friendlyAuthError, isStandaloneApp } from "../lib/auth-redirect";
import { supabase } from "../lib/supabase";
import type { SyncStatus } from "../lib/readings";

type Props = {
  email: string | null;
  sync: SyncStatus;
  onSignedIn: () => void;
  openRequest?: number;
};

export function AccountBar({ email, sync, onSignedIn, openRequest = 0 }: Props) {
  const [open, setOpen] = useState(false);
  const [seenRequest, setSeenRequest] = useState(openRequest);
  if (openRequest !== seenRequest) {
    setSeenRequest(openRequest);
    setOpen(true);
  }
  const [address, setAddress] = useState("");
  const [password, setPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [code, setCode] = useState("");
  const [showLink, setShowLink] = useState(false);
  const [showCode, setShowCode] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const standalone = isStandaloneApp();

  async function signIn() {
    const trimmed = address.trim();
    if (!trimmed || !password) return;
    setBusy(true);
    setMessage(null);
    const { error } = await supabase.auth.signInWithPassword({ email: trimmed, password });
    setBusy(false);
    if (error) {
      setMessage(friendlyAuthError(error));
      return;
    }
    setPassword("");
    setOpen(false);
    onSignedIn();
  }

  async function signUp() {
    const trimmed = address.trim();
    if (!trimmed || password.length < 6) {
      setMessage("Use a password with at least 6 characters.");
      return;
    }
    setBusy(true);
    setMessage(null);
    const { data, error } = await supabase.auth.signUp({
      email: trimmed,
      password,
      options: { emailRedirectTo: `${window.location.origin}/` },
    });
    setBusy(false);
    if (error) {
      setMessage(friendlyAuthError(error));
      return;
    }
    if (data.session) {
      setPassword("");
      setOpen(false);
      onSignedIn();
      return;
    }
    setMessage("Check your email and open the confirmation link. Then come back here and sign in with your password.");
  }

  async function sendLink() {
    const trimmed = address.trim();
    if (!trimmed) return;
    setBusy(true);
    setMessage(null);
    const { error } = await supabase.auth.signInWithOtp({
      email: trimmed,
      options: {
        emailRedirectTo: `${window.location.origin}/`,
        shouldCreateUser: true,
      },
    });
    setBusy(false);
    if (error) {
      setMessage(friendlyAuthError(error));
      return;
    }
    setMessage("Check your email for the sign-in link.");
  }

  async function verifyCode() {
    const token = code.trim();
    if (!token) return;
    setBusy(true);
    setMessage(null);
    const { error } = await supabase.auth.verifyOtp({
      email: address.trim(),
      token,
      type: "email",
    });
    setBusy(false);
    if (error) {
      setMessage(friendlyAuthError(error));
      return;
    }
    setCode("");
    setShowCode(false);
    setOpen(false);
    onSignedIn();
  }

  async function savePassword() {
    if (newPassword.length < 6) {
      setMessage("Use a password with at least 6 characters.");
      return;
    }
    setBusy(true);
    setMessage(null);
    const { error } = await supabase.auth.updateUser({ password: newPassword });
    setBusy(false);
    if (error) {
      setMessage(friendlyAuthError(error));
      return;
    }
    setNewPassword("");
    setMessage("Password saved. Use it to sign in inside this app.");
  }

  async function signOut() {
    await supabase.auth.signOut();
    setOpen(false);
  }

  return (
    <div className="account-bar">
      <div>
        <strong>{email ? email : "Readings stay on this phone until you sign in"}</strong>
        <div className="muted">{sync.message}</div>
      </div>
      <button type="button" className="btn" onClick={() => setOpen((value) => !value)}>
        {email ? "Account" : "Sign in"}
      </button>
      {open ? (
        <div className="account-panel">
          {email ? (
            <>
              <label className="field">
                <span>Set a password</span>
                <input
                  type="password"
                  autoComplete="new-password"
                  value={newPassword}
                  onChange={(event) => setNewPassword(event.target.value)}
                  placeholder="At least 6 characters"
                />
              </label>
              <button type="button" className="btn primary" disabled={busy || newPassword.length < 6} onClick={() => void savePassword()}>
                Save password
              </button>
              <p className="muted">If you signed in with an email link, save a password here. Then you can sign in inside the installed app.</p>
              <button type="button" className="btn" onClick={() => void signOut()}>
                Sign out
              </button>
            </>
          ) : (
            <>
              <label className="field">
                <span>Email</span>
                <input
                  type="email"
                  inputMode="email"
                  autoComplete="email"
                  value={address}
                  onChange={(event) => setAddress(event.target.value)}
                  placeholder="you@shop.com"
                />
              </label>
              <label className="field">
                <span>Password</span>
                <input
                  type="password"
                  autoComplete="current-password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                />
              </label>
              <button type="button" className="btn primary" disabled={busy || !address.trim() || !password} onClick={() => void signIn()}>
                Sign in
              </button>
              <button type="button" className="btn" disabled={busy || !address.trim() || password.length < 6} onClick={() => void signUp()}>
                Create account
              </button>
              {standalone ? (
                <p className="muted">
                  Sign in here with your password. An email link may open in the browser instead of this installed app.
                </p>
              ) : (
                <p className="muted">Use your password to sign in. After you create an account, confirm the email, then sign in here.</p>
              )}
              <button type="button" className="btn" onClick={() => setShowLink((value) => !value)}>
                Email me a sign-in link
              </button>
              {showLink ? (
                <>
                  <button type="button" className="btn" disabled={busy || !address.trim()} onClick={() => void sendLink()}>
                    Send sign-in link
                  </button>
                  <button type="button" className="btn" onClick={() => setShowCode((value) => !value)}>
                    I have a code
                  </button>
                </>
              ) : null}
              {showLink && showCode ? (
                <>
                  <label className="field">
                    <span>Email code</span>
                    <input
                      inputMode="numeric"
                      autoComplete="one-time-code"
                      value={code}
                      onChange={(event) => setCode(event.target.value)}
                      placeholder="Only if the email contains a code"
                    />
                  </label>
                  <button
                    type="button"
                    className="btn"
                    disabled={busy || !code.trim() || !address.trim()}
                    onClick={() => void verifyCode()}
                  >
                    Verify code
                  </button>
                </>
              ) : null}
            </>
          )}
          {message ? <p className="banner">{message}</p> : null}
        </div>
      ) : null}
    </div>
  );
}
