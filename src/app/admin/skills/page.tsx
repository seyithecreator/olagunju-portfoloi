import Link from "next/link";
import { requireAdmin } from "@/lib/admin";
import { AdminShell, EntryActions } from "../admin-shell";
import { deleteSkill, saveSkill } from "./actions";

type Search = Promise<{ edit?: string; error?: string; saved?: string }>;

export default async function SkillsPage({ searchParams }: { searchParams: Search }) {
  const { supabase, user } = await requireAdmin();
  const sp = await searchParams;
  const [{ data: skills }, { data: sections }] = await Promise.all([
    supabase.from("skills").select("*").order("category").order("sort_order"),
    supabase.from("portfolio_sections").select("title,slug").order("sort_order"),
  ]);
  const current = sp.edit ? skills?.find((x) => x.id === sp.edit) : null;

  return (
    <AdminShell
      current="/admin/skills"
      email={user.email}
      eyebrow="Content / Skills"
      title="SKILLS LIBRARY"
      error={sp.error}
      saved={sp.saved}
    >
      <form action={saveSkill} className="admin-form" key={current?.id ?? "new"}>
        <h2 className="pixel admin-subtitle">{current ? "Edit skill" : "Add skill"}</h2>
        <input type="hidden" name="id" value={current?.id ?? ""} />
        <div className="admin-form-grid">
          <div className="field">
            <label htmlFor="s-name">Skill name *</label>
            <input id="s-name" name="name" defaultValue={current?.name ?? ""} required />
          </div>
          <div className="field">
            <label htmlFor="s-cat">Career path / category *</label>
            <select id="s-cat" name="category" defaultValue={current?.category ?? sections?.[0]?.slug ?? ""} required>
              {(sections ?? []).map((x) => (
                <option key={x.slug} value={x.slug}>
                  {x.title}
                </option>
              ))}
            </select>
          </div>
        </div>
        <div className="field">
          <label htmlFor="s-level">Level / context</label>
          <textarea
            id="s-level"
            name="level"
            className="admin-textarea-short"
            defaultValue={current?.level ?? current?.proficiency_label ?? ""}
            placeholder="e.g. Fundamentals — navigating Linux systems and the terminal"
          />
        </div>
        <div className="field admin-field-narrow">
          <label htmlFor="s-order">Display order (lower appears first)</label>
          <input id="s-order" type="number" name="sort_order" defaultValue={current?.sort_order ?? 0} />
        </div>
        <label className="admin-check">
          <input type="checkbox" name="visible" defaultChecked={current?.visible ?? true} /> Visible on the site
        </label>
        <div className="admin-form-actions">
          <button className="button">{current ? "Save changes" : "Add skill"}</button>
          <Link className="button" href="/admin/skills">
            Clear form
          </Link>
        </div>
      </form>

      <h2 className="pixel admin-subtitle">Entries ({skills?.length ?? 0})</h2>
      <div className="admin-list admin-list-grid">
        {skills?.map((x) => (
          <div key={x.id} className="card admin-entry">
            <strong>{x.name}</strong>
            <div className="eyebrow admin-entry-meta">
              {x.category}
              {x.visible === false ? " · hidden" : ""}
            </div>
            {(x.level || x.proficiency_label) && <p className="muted admin-small">{x.level || x.proficiency_label}</p>}
            <EntryActions editHref={`/admin/skills?edit=${x.id}`} deleteAction={deleteSkill} id={x.id} label={x.name} />
          </div>
        ))}
      </div>
    </AdminShell>
  );
}
