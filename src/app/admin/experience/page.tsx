import Link from "next/link";
import { requireAdmin } from "@/lib/admin";
import { displayDate } from "@/lib/site";
import { AdminShell, EntryActions } from "../admin-shell";
import { deleteExperience, saveExperience } from "./actions";

type Search = Promise<{ edit?: string; error?: string; saved?: string }>;

export default async function ExperiencePage({ searchParams }: { searchParams: Search }) {
  const { supabase, user } = await requireAdmin();
  const sp = await searchParams;
  const [{ data: items }, { data: sections }] = await Promise.all([
    supabase.from("experiences").select("*").order("start_date", { ascending: false }),
    supabase.from("portfolio_sections").select("title,slug").order("sort_order"),
  ]);
  const current = sp.edit ? items?.find((x) => x.id === sp.edit) : null;

  return (
    <AdminShell
      current="/admin/experience"
      email={user.email}
      eyebrow="Content / Experience"
      title="EXPERIENCE"
      intro="Add experience from any career path: Robotics, Retail, Education, Cybersecurity, or others."
      error={sp.error}
      saved={sp.saved}
    >
      <form action={saveExperience} className="admin-form" key={current?.id ?? "new"}>
        <h2 className="pixel admin-subtitle">{current ? "Edit experience" : "Add experience"}</h2>
        <input type="hidden" name="id" value={current?.id ?? ""} />
        <div className="admin-form-grid">
          <div className="field">
            <label htmlFor="e-title">Role / title *</label>
            <input id="e-title" name="title" defaultValue={current?.title ?? ""} required />
          </div>
          <div className="field">
            <label htmlFor="e-org">Organisation</label>
            <input id="e-org" name="organization" defaultValue={current?.organization ?? ""} />
          </div>
          <div className="field">
            <label htmlFor="e-cat">Career path / category *</label>
            <select id="e-cat" name="category" defaultValue={current?.category ?? sections?.[0]?.slug ?? ""} required>
              {(sections ?? []).map((x) => (
                <option key={x.slug} value={x.slug}>
                  {x.title}
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label htmlFor="e-start">Start date</label>
            <input id="e-start" type="date" name="start_date" defaultValue={current?.start_date ?? ""} />
          </div>
          <div className="field">
            <label htmlFor="e-end">End date (leave blank if current)</label>
            <input id="e-end" type="date" name="end_date" defaultValue={current?.end_date ?? ""} />
          </div>
        </div>
        <div className="field">
          <label htmlFor="e-desc">Description</label>
          <textarea id="e-desc" name="description" defaultValue={current?.description ?? ""} />
        </div>
        <label className="admin-check">
          <input type="checkbox" name="current" defaultChecked={current?.current ?? current?.is_current ?? false} />{" "}
          Current role
        </label>
        <div className="admin-form-actions">
          <button className="button">{current ? "Save changes" : "Add experience"}</button>
          <Link className="button" href="/admin/experience">
            Clear form
          </Link>
        </div>
      </form>

      <h2 className="pixel admin-subtitle">Entries ({items?.length ?? 0})</h2>
      <div className="admin-list">
        {items?.map((x) => (
          <div key={x.id} className="card admin-entry">
            <strong>{x.title}</strong>
            {x.organization && <span> — {x.organization}</span>}
            <p className="muted admin-small">
              {x.category} · {displayDate(x.start_date) || "Date not set"} –{" "}
              {x.current || x.is_current ? "Present" : displayDate(x.end_date)}
            </p>
            {x.description && <p className="admin-small admin-pre">{x.description}</p>}
            <EntryActions
              editHref={`/admin/experience?edit=${x.id}`}
              deleteAction={deleteExperience}
              id={x.id}
              label={x.title}
            />
          </div>
        ))}
      </div>
    </AdminShell>
  );
}
