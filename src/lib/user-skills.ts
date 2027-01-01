import { supabase } from "./supabase";
import type { UserSkillRow } from "./skill-select";

export type StoredSkill = UserSkillRow & {
  id: string;
};

const DISABLED_KEY = "ranger-disabled-builtin-skills";
const LOCAL_SKILLS_KEY = "ranger-local-skills";

export function loadLocalSkills(): StoredSkill[] {
  try {
    const raw = localStorage.getItem(LOCAL_SKILLS_KEY);
    const parsed = raw ? (JSON.parse(raw) as unknown) : [];
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((item): item is StoredSkill => {
      if (!item || typeof item !== "object") return false;
      const row = item as StoredSkill;
      return typeof row.id === "string" && typeof row.slug === "string" && typeof row.title === "string";
    });
  } catch {
    return [];
  }
}

function saveLocalSkills(rows: StoredSkill[]) {
  localStorage.setItem(LOCAL_SKILLS_KEY, JSON.stringify(rows));
}

export function saveLocalSkill(skill: {
  id?: string;
  slug: string;
  title: string;
  when_to_use: string;
  body: string;
  enabled: boolean;
  overrides_builtin: string | null;
}): void {
  const rows = loadLocalSkills();
  const id = skill.id ?? crypto.randomUUID();
  const next: StoredSkill = { ...skill, id };
  const index = rows.findIndex((row) => row.id === id);
  if (index >= 0) rows[index] = next;
  else rows.push(next);
  saveLocalSkills(rows);
}

export function deleteLocalSkill(id: string): void {
  saveLocalSkills(loadLocalSkills().filter((row) => row.id !== id));
}

export function loadLocalDisabledBuiltins(): string[] {
  try {
    const raw = localStorage.getItem(DISABLED_KEY);
    const parsed = raw ? (JSON.parse(raw) as unknown) : [];
    return Array.isArray(parsed) ? parsed.filter((item) => typeof item === "string") : [];
  } catch {
    return [];
  }
}

export function saveLocalDisabledBuiltins(slugs: string[]) {
  localStorage.setItem(DISABLED_KEY, JSON.stringify(slugs));
}

export async function fetchUserSkills(): Promise<StoredSkill[]> {
  const { data: sessionData } = await supabase.auth.getSession();
  if (!sessionData.session) return [];
  const { data, error } = await supabase
    .from("assistant_skills")
    .select("id, slug, title, when_to_use, body, enabled, overrides_builtin")
    .order("title");
  if (error) throw error;
  return (data ?? []) as StoredSkill[];
}

export async function saveUserSkill(skill: {
  id?: string;
  slug: string;
  title: string;
  when_to_use: string;
  body: string;
  enabled: boolean;
  overrides_builtin: string | null;
}): Promise<void> {
  const row = {
    slug: skill.slug,
    title: skill.title,
    when_to_use: skill.when_to_use,
    body: skill.body,
    enabled: skill.enabled,
    overrides_builtin: skill.overrides_builtin,
  };
  if (skill.id) {
    const { error } = await supabase.from("assistant_skills").update(row).eq("id", skill.id);
    if (error) throw error;
    return;
  }
  const { error } = await supabase.from("assistant_skills").insert(row);
  if (error) throw error;
}

export async function deleteUserSkill(id: string): Promise<void> {
  const { error } = await supabase.from("assistant_skills").delete().eq("id", id);
  if (error) throw error;
}

export function disabledSlugsFromRows(rows: StoredSkill[]): string[] {
  return rows
    .filter((row) => row.overrides_builtin && !row.enabled && row.slug.startsWith("disabled:"))
    .map((row) => row.overrides_builtin)
    .filter((slug): slug is string => Boolean(slug));
}
