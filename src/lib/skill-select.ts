export type SkillRecord = {
  slug: string;
  title: string;
  when_to_use: string;
  tags: string[];
  body: string;
  source: "builtin" | "user";
  overrides_builtin?: string | null;
};

export type UserSkillRow = {
  slug: string;
  title: string;
  when_to_use: string;
  body: string;
  enabled: boolean;
  overrides_builtin: string | null;
};

export function mergeSkills(
  builtins: { slug: string; title: string; when_to_use: string; tags: string[]; body: string }[],
  userSkills: UserSkillRow[],
  disabledBuiltins: string[] = [],
): SkillRecord[] {
  const disabled = new Set(disabledBuiltins);
  const overridden = new Set<string>();

  for (const skill of userSkills) {
    if (skill.overrides_builtin) overridden.add(skill.overrides_builtin);
  }

  const merged: SkillRecord[] = [];
  for (const skill of builtins) {
    if (disabled.has(skill.slug) || overridden.has(skill.slug)) continue;
    merged.push({ ...skill, source: "builtin", overrides_builtin: null });
  }

  for (const skill of userSkills) {
    if (!skill.enabled) continue;
    if (skill.slug.startsWith("disabled:")) continue;
    merged.push({
      slug: skill.slug,
      title: skill.title,
      when_to_use: skill.when_to_use,
      tags: [],
      body: skill.body,
      source: "user",
      overrides_builtin: skill.overrides_builtin,
    });
  }

  return merged;
}

function tokens(text: string): string[] {
  return text
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((part) => part.length >= 3);
}

export function selectSkills(skills: SkillRecord[], question: string, selectedText: string, limit = 3): SkillRecord[] {
  const haystack = `${question} ${selectedText}`.toLowerCase();
  const words = new Set(tokens(haystack));
  const scored = skills
    .map((skill) => {
      let score = 0;
      for (const tag of skill.tags) {
        if (haystack.includes(tag.toLowerCase())) score += 4;
      }
      for (const word of tokens(`${skill.slug} ${skill.title} ${skill.when_to_use}`)) {
        if (words.has(word)) score += 1;
      }
      if (skill.slug === "safety" && /\b(test|probe|meter|battery|fuel|start|spark|ground)\b/.test(haystack)) {
        score += 3;
      }
      return { skill, score };
    })
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score);

  const picked = scored.slice(0, limit).map((item) => item.skill);
  const safety = skills.find((skill) => skill.slug === "safety");
  if (safety && picked.some((skill) => skill.slug !== "safety") && !picked.some((skill) => skill.slug === "safety")) {
    picked.push(safety);
  }
  return picked;
}

export function skillIndex(skills: SkillRecord[]): string {
  return skills.map((skill) => `${skill.slug} | ${skill.title} | ${skill.when_to_use}`).join("\n");
}

export function skillBodies(skills: SkillRecord[]): string {
  if (skills.length === 0) return "No skill bodies were preselected. Use load_skill if a when_to_use line matches.";
  return skills.map((skill) => `SKILL ${skill.slug} (${skill.source})\n${skill.body}`).join("\n\n");
}
