import { useCallback, useEffect, useState } from "react";
import {
  loadLocalReadings,
  markReadingDeleted,
  saveReadingLocal,
  syncReadings,
  type MeterReading,
  type ReadingDraft,
  type SyncStatus,
} from "./readings";
import { supabase } from "./supabase";

function statusFor(online: boolean, signedIn: boolean, readings: MeterReading[], error: string | null, syncing: boolean): SyncStatus {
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
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [online, setOnline] = useState(() => (typeof navigator === "undefined" ? true : navigator.onLine));
  const [syncing, setSyncing] = useState(false);
  const [syncError, setSyncError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    const local = (await loadLocalReadings()).filter((row) => !row.deleted);
    setReadings(local);
    const { data } = await supabase.auth.getSession();
    setEmail(data.session?.user.email ?? null);
    setAccessToken(data.session?.access_token ?? null);
    if (!data.session || !navigator.onLine) return;
    setSyncing(true);
    const result = await syncReadings();
    setReadings(result.readings);
    setSyncError(result.error);
    setSyncing(false);
  }, []);

  useEffect(() => {
    void refresh();
    const { data } = supabase.auth.onAuthStateChange(() => {
      void refresh();
    });
    const on = () => {
      setOnline(true);
      void refresh();
    };
    const off = () => setOnline(false);
    window.addEventListener("online", on);
    window.addEventListener("offline", off);
    return () => {
      data.subscription.unsubscribe();
      window.removeEventListener("online", on);
      window.removeEventListener("offline", off);
    };
  }, [refresh]);

  const save = useCallback(
    async (draft: ReadingDraft) => {
      await saveReadingLocal(draft);
      await refresh();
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

  const sync = statusFor(online, Boolean(email), readings, syncError, syncing);

  return { readings, email, accessToken, sync, save, remove, refresh };
}
