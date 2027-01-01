import { useState } from "react";
import { supabase } from "../lib/supabase";
import type { SyncStatus } from "../lib/readings";

type Props = {
  email: string | null;
  sync: SyncStatus;
  onSignedIn: () => void;
};

export function AccountBar({ email, sync, onSignedIn }: Props) {
  const [open, setOpen] = useState(false);
  const [address, setAddress] = useState("");
  const [code, setCode] = useState("");
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  async function sendCode() {
    const trimmed = address.trim();
    if (!trimmed) return;
    setBusy(true);
    setMessage(null);
    const { error } = await supabase.auth.signInWithOtp({
      email: trimmed,
      options: { shouldCreateUser: true },
    });
    setBusy(false);
    if (error) {
      setMessage(error.message);
      return;
    }
    setSent(true);
    setMessage("Enter the code from your email.");
  }

  async function verifyCode() {
    setBusy(true);
    setMessage(null);
    const { error } = await supabase.auth.verifyOtp({
      email: address.trim(),
      token: code.trim(),
      type: "email",
    });
    setBusy(false);
    if (error) {
      setMessage(error.message);
      return;
    }
    setCode("");
    setSent(false);
    setOpen(false);
    onSignedIn();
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
            <button type="button" className="btn" onClick={() => void signOut()}>
              Sign out
            </button>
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
              <button type="button" className="btn primary" disabled={busy || !address.trim()} onClick={() => void sendCode()}>
                Send code
              </button>
              {sent ? (
                <>
                  <label className="field">
                    <span>Email code</span>
                    <input
                      inputMode="numeric"
                      autoComplete="one-time-code"
                      value={code}
                      onChange={(event) => setCode(event.target.value)}
                      placeholder="6-digit code"
                    />
                  </label>
                  <button type="button" className="btn primary" disabled={busy || code.trim().length < 6} onClick={() => void verifyCode()}>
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
