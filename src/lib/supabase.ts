import { createClient } from "@supabase/supabase-js";

export const SUPABASE_URL =
  import.meta.env.VITE_SUPABASE_URL?.trim() || "https://hmuzhkpreqhjhxtrshhu.supabase.co";

export const SUPABASE_PUBLISHABLE_KEY =
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY?.trim() ||
  "sb_publishable_Ue_glHq3LQsndHELsPMYlg_Z1X_lc7F";

export const supabase = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
    // Default Confirm signup / Magic Link templates redirect with tokens in the URL hash.
    flowType: "implicit",
  },
});
