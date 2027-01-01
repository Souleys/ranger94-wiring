import { useCallback, useEffect, useState } from "react";
import { consumeAuthRedirect } from "./auth-redirect";
import { syncPhotos } from "./photos";
import {
  loadLocalReadings,
  markReadingDeleted,
  saveReadingLocal,
  syncReadings,
  type MeterReading,
  type ReadingDraft,
  type SyncStatus,
} from "./readings";
import { isOwnerUser } from "./owner";
import { supabase } from "./supabase";

function statusFor(
  online: boolean,
  signedIn: boolean,
  owner: boolean,
  readings: MeterReading[],
  error: string | null,
  syncing: boolean,
): SyncStatus {
  const pending = readings.filter((row) => row.pending).length;
  if (syncing) {
    return { online, signedIn, pending, state: "syncing", message: "Syncing readings…" };
  }
  if (error) {
    return { online, signedIn, pending, state: "error", message: error };
  }
  if (!signedIn) {
    return {
      online,
      signedIn,
      pending,
      state: "local",
      message: pending > 0 ? `${pending} reading${pending === 1 ? "" : "s"} saved on this phone. Sign in to sync.` : "Sign in to sync readings.",
    };
  }
  if (!owner) {
    return { online, signedIn, pending, state: "local", message: "Saved on this device only" };
  }
  if (!online) {
    return {
      online,
      signedIn,
      pending,
      state: "local",
      message: pending > 0 ? `${pending} reading${pending === 1 ? "" : "s"} waiting for a connection.` : "Offline. Readings stay on this phone.",
    };
  }
  if (pending > 0) {
    return { online, signedIn, pending, state: "local", message: `${pending} reading${pending === 1 ? "" : "s"} waiting to sync.` };
  }
  return { online, signedIn, pending, state: "synced", message: "Readings synced." };
}

export function useReadings() {
  const [readings, setReadings] = useState<MeterReading[]>([]);
  const [email, setEmail] = useState<string | null>(null);
  const [userId, setUserId] = useState<string | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [online, setOnline] = useState(() => (typeof navigator === "undefined" ? true : navigator.onLine));
  const [syncing, setSyncing] = useState(false);
  const [syncError, setSyncError] = useState<string | null>(null);
  const [authToast, setAuthToast] = useState<string | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    const local = (await loadLocalReadings()).filter((row) => !row.deleted);
    setReadings(local);
    const { data } = await supabase.auth.getSession();
    setEmail(data.session?.user.email ?? null);
    setUserId(data.session?.user.id ?? null);
    setAccessToken(data.session?.access_token ?? null);
    if (!data.session || !isOwnerUser(data.session.user.id) || !navigator.onLine) return;
    setSyncing(true);
    const result = await syncReadings();
    const photoError = await syncPhotos();
    setReadings(result.readings);
    setSyncError(result.error || photoError);
    setSyncing(false);
  }, []);

  useEffect(() => {
    let cancelled = false;
    const handleRedirect = async () => {
      const redirect = await consumeAuthRedirect();
      if (cancelled) return;
      if (redirect.error) setAuthError(redirect.error);
      else setAuthError(null);
      if (redirect.fromLink && redirect.signedIn) setAuthToast("Signed in.");
      await refresh();
    };
    void handleRedirect();
    const { data } = supabase.auth.onAuthStateChange(() => {
      void refresh();
    });
    const on = () => {
      setOnline(true);
      void refresh();
    };
    const off = () => setOnline(false);
    const onHash = () => {
      void handleRedirect();
    };
    const onVisible = () => {
      if (document.visibilityState === "visible") void refresh();
    };
    const onFocus = () => {
      void refresh();
    };
    window.addEventListener("online", on);
    window.addEventListener("offline", off);
    window.addEventListener("hashchange", onHash);
    window.addEventListener("focus", onFocus);
    window.addEventListener("pageshow", onFocus);
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      cancelled = true;
      data.subscription.unsubscribe();
      window.removeEventListener("online", on);
      window.removeEventListener("offline", off);
      window.removeEventListener("hashchange", onHash);
      window.removeEventListener("focus", onFocus);
      window.removeEventListener("pageshow", onFocus);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [refresh]);

  useEffect(() => {
    if (!authToast) return;
    const timer = window.setTimeout(() => setAuthToast(null), 4000);
    return () => window.clearTimeout(timer);
  }, [authToast]);

  const save = useCallback(
    async (draft: ReadingDraft) => {
      const reading = await saveReadingLocal(draft);
      await refresh();
      return reading;
    },
    [refresh],
  );

  const remove = useCallback(
    async (clientId: string) => {
      await markReadingDeleted(clientId);
      await refresh();
    },
    [refresh],
  );

  const sync = statusFor(online, Boolean(email), isOwnerUser(userId), readings, syncError, syncing);

  return { readings, email, userId, accessToken, sync, save, remove, refresh, authToast, authError };
}
