import { useEffect, useMemo, useState } from "react";
import { BUILTIN_SKILLS } from "../lib/builtin-skills.generated";
import {
  deleteUserSkill,
  disabledSlugsFromRows,
  fetchUserSkills,
  loadLocalDisabledBuiltins,
  saveLocalDisabledBuiltins,
  saveUserSkill,
  type StoredSkill,
} from "../lib/user-skills";

type Props = {
  open: boolean;
  signedIn: boolean;
  onClose: () => void;
};

type EditorState = {
  id?: string;
  slug: string;
  title: string;
  when_to_use: string;
  body: string;
  enabled: boolean;
  overrides_builtin: string | null;
};

const EMPTY: EditorState = {
  slug: "",
  title: "",
  when_to_use: "",
  body: "",
  enabled: true,
  overrides_builtin: null,
};

export function SkillsScreen({ open, signedIn, onClose }: Props) {
  const [userSkills, setUserSkills] = useState<StoredSkill[]>([]);
  const [disabled, setDisabled] = useState<string[]>(() => loadLocalDisabledBuiltins());
  const [viewSlug, setViewSlug] = useState<string | null>(null);
  const [editor, setEditor] = useState<EditorState | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  async function reload() {
    if (!signedIn) {
      setUserSkills([]);
      setDisabled(loadLocalDisabledBuiltins());
      return;
    }
    const rows = await fetchUserSkills();
    setUserSkills(rows);
    setDisabled(disabledSlugsFromRows(rows));
  }

  useEffect(() => {
    if (!open) return;
    void reload().catch((error: unknown) => {
      setMessage(error instanceof Error ? error.message : "Could not load skills.");
    });
  }, [open, signedIn]);

  const visibleUserSkills = useMemo(
    () => userSkills.filter((skill) => !skill.slug.startsWith("disabled:")),
    [userSkills],
  );

  if (!open) return null;

  const viewing = BUILTIN_SKILLS.find((skill) => skill.slug === viewSlug) ?? null;

  async function toggleBuiltin(slug: string, enabled: boolean) {
    setMessage(null);
    if (!signedIn) {
      const next = enabled ? disabled.filter((item) => item !== slug) : [...new Set([...disabled, slug])];
      saveLocalDisabledBuiltins(next);
      setDisabled(next);
      return;
    }
    const existing = userSkills.find((skill) => skill.slug === `disabled:${slug}`);
    try {
      if (enabled && existing) await deleteUserSkill(existing.id);
      if (!enabled && !existing) {
        const builtin = BUILTIN_SKILLS.find((skill) => skill.slug === slug);
        await saveUserSkill({
          slug: `disabled:${slug}`,
          title: builtin?.title ?? slug,
          when_to_use: builtin?.when_to_use ?? "Disabled built-in skill",
          body: "Disabled built-in skill.",
          enabled: false,
          overrides_builtin: slug,
        });
      }
      await reload();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not update the built-in skill.");
    }
  }

  async function saveEditor() {
    if (!editor || !signedIn) return;
    setMessage(null);
    try {
      await saveUserSkill(editor);
      setEditor(null);
      await reload();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not save the skill.");
    }
  }

  return (
    <div className="chat-sheet" role="dialog" aria-modal="true" aria-label="Assistant skills">
      <header className="chat-head">
        <div>
          <strong>Skills</strong>
          <div className="muted">Procedures the assistant can load for a question</div>
        </div>
        <button type="button" className="btn quiet" onClick={onClose}>
          Close
        </button>
      </header>
      <div className="skills-body">
        {message ? <p className="banner">{message}</p> : null}
        {editor ? (
          <div className="skill-editor">
            <label className="field">
              <span>Slug</span>
              <input value={editor.slug} onChange={(event) => setEditor({ ...editor, slug: event.target.value })} />
            </label>
            <label className="field">
              <span>Title</span>
              <input value={editor.title} onChange={(event) => setEditor({ ...editor, title: event.target.value })} />
            </label>
            <label className="field">
              <span>When to use</span>
              <textarea
                rows={3}
                value={editor.when_to_use}
                onChange={(event) => setEditor({ ...editor, when_to_use: event.target.value })}
              />
            </label>
            <label className="field">
              <span>Procedure (markdown)</span>
              <textarea rows={12} value={editor.body} onChange={(event) => setEditor({ ...editor, body: event.target.value })} />
            </label>
            <label className="skill-toggle">
              <input
                type="checkbox"
                checked={editor.enabled}
                onChange={(event) => setEditor({ ...editor, enabled: event.target.checked })}
              />
              Enabled
            </label>
            <div className="chip-row">
              <button type="button" className="btn primary" onClick={() => void saveEditor()}>
                Save skill
              </button>
              <button type="button" className="btn" onClick={() => setEditor(null)}>
                Cancel
              </button>
            </div>
          </div>
        ) : (
          <>
            <div className="chip-row">
              <button
                type="button"
                className="btn primary"
                disabled={!signedIn}
                onClick={() => setEditor({ ...EMPTY })}
              >
                New skill
              </button>
            </div>
            {!signedIn ? <p className="muted">Sign in to create, edit, or sync your own skills. Built-in skills can still be viewed, and disabled on this phone.</p> : null}

            <h2 className="subhead">Built-in</h2>
            {BUILTIN_SKILLS.map((skill) => {
              const off = disabled.includes(skill.slug);
              return (
                <article key={skill.slug} className="reading-card">
                  <div className="reading-card-head">
                    <strong>{skill.title}</strong>
                    <span className="muted">{off ? "Disabled" : "Enabled"}</span>
                  </div>
                  <p className="muted">{skill.when_to_use}</p>
                  <div className="chip-row">
                    <button type="button" className="btn" onClick={() => setViewSlug(skill.slug)}>
                      View
                    </button>
                    <button
                      type="button"
                      className="btn"
                      disabled={!signedIn}
                      onClick={() =>
                        setEditor({
                          slug: `${skill.slug}-copy`,
                          title: `${skill.title} copy`,
                          when_to_use: skill.when_to_use,
                          body: skill.body,
                          enabled: true,
                          overrides_builtin: skill.slug,
                        })
                      }
                    >
                      Duplicate
                    </button>
                    <button type="button" className="btn" onClick={() => void toggleBuiltin(skill.slug, off)}>
                      {off ? "Enable" : "Disable"}
                    </button>
                  </div>
                </article>
              );
            })}

            <h2 className="subhead">Your skills</h2>
            {visibleUserSkills.length === 0 ? <p className="muted">No personal skills yet.</p> : null}
            {visibleUserSkills.map((skill) => (
              <article key={skill.id} className="reading-card">
                <div className="reading-card-head">
                  <strong>{skill.title}</strong>
                  <span className="muted">{skill.enabled ? "Enabled" : "Disabled"}</span>
                </div>
                <p className="muted">{skill.when_to_use}</p>
                {skill.overrides_builtin ? <p className="muted">Replaces built-in {skill.overrides_builtin}</p> : null}
                <div className="chip-row">
                  <button
                    type="button"
                    className="btn"
                    onClick={() =>
                      setEditor({
                        id: skill.id,
                        slug: skill.slug,
                        title: skill.title,
                        when_to_use: skill.when_to_use,
                        body: skill.body,
                        enabled: skill.enabled,
                        overrides_builtin: skill.overrides_builtin,
                      })
                    }
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    className="btn"
                    onClick={() =>
                      void saveUserSkill({ ...skill, enabled: !skill.enabled })
                        .then(() => reload())
                        .catch((error: unknown) => setMessage(error instanceof Error ? error.message : "Could not update the skill."))
                    }
                  >
                    {skill.enabled ? "Disable" : "Enable"}
                  </button>
                  <button
                    type="button"
                    className="btn"
                    onClick={() => {
                      if (!window.confirm("Delete this skill?")) return;
                      void deleteUserSkill(skill.id)
                        .then(() => reload())
                        .catch((error: unknown) => setMessage(error instanceof Error ? error.message : "Could not delete the skill."));
                    }}
                  >
                    Delete
                  </button>
                </div>
              </article>
            ))}
          </>
        )}

        {viewing ? (
          <div className="callout">
            <strong>{viewing.title}</strong>
            <pre className="skill-view">{viewing.body}</pre>
            <button type="button" className="btn" onClick={() => setViewSlug(null)}>
              Close view
            </button>
          </div>
        ) : null}
      </div>
    </div>
  );
}
