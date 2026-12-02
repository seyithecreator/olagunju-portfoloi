import Link from "next/link";
import { requireAdmin } from "@/lib/admin";
import { slugify } from "@/lib/site";
import { AdminShell, EntryActions } from "../admin-shell";
import { deleteProject, saveProject } from "./actions";
import ProjectVideoUpload from "./project-video-upload";

type Search = Promise<{ edit?: string; error?: string; saved?: string }>;

export default async function ProjectsAdmin({ searchParams }: { searchParams: Search }) {
  const { supabase, user } = await requireAdmin();
  const sp = await searchParams;
  const [{ data: projects }, { data: sections }] = await Promise.all([
    supabase.from("projects").select("*").order("created_at", { ascending: false }),
    supabase.from("portfolio_sections").select("title,slug").order("sort_order"),
  ]);
  const current = sp.edit ? projects?.find((p) => p.id === sp.edit) : null;
  const { data: linked } = current
    ? await supabase.from("project_sections").select("section_slug").eq("project_id", current.id)
    : { data: [] as { section_slug: string }[] };
  const selectedSlugs = (linked ?? []).map((x) => x.section_slug);

  const isChecked = (slug: string) => {
    if (!current) return slug === "cybersecurity";
    if (selectedSlugs.length) return selectedSlugs.includes(slug);
    return current.category === slug;
  };

  return (
    <AdminShell
      current="/admin/projects"
      email={user.email}
      eyebrow="Content / Projects"
      title="PROJECT MANAGER"
      error={sp.error}
      saved={sp.saved}
    >
      <form action={saveProject} className="admin-form" key={current?.id ?? "new"}>
        <h2 className="pixel admin-subtitle">{current ? "Edit project" : "Add a project"}</h2>
        <input type="hidden" name="id" value={current?.id ?? ""} />
        <div className="admin-form-grid">
          <div className="field">
            <label htmlFor="p-title">Project title *</label>
            <input id="p-title" name="title" defaultValue={current?.title ?? ""} required />
          </div>
          <div className="field">
            <label htmlFor="p-slug">URL slug * (example: phishguard)</label>
            <input
              id="p-slug"
              name="slug"
              defaultValue={current ? slugify(current.slug) : ""}
              required
              pattern="[a-z0-9-]+"
              title="Lowercase letters, numbers and hyphens only"
            />
          </div>
        </div>
        <fieldset className="field admin-fieldset">
          <legend>Career paths / sections *</legend>
          <p className="muted admin-small">
            Select every area this project belongs to. The first one ticked is used for the &ldquo;Back to…&rdquo; link.
          </p>
          <div className="admin-choice-grid">
            {(sections ?? []).map((section) => (
              <label key={section.slug} className="admin-choice">
                <input
                  type="checkbox"
                  name="career_sections"
                  value={section.slug}
                  defaultChecked={isChecked(section.slug)}
                />
                {section.title}
              </label>
            ))}
          </div>
        </fieldset>
        <div className="field">
          <label htmlFor="p-summary">Short summary *</label>
          <textarea
            id="p-summary"
            name="summary"
            className="admin-textarea-short"
            defaultValue={current?.summary ?? ""}
            required
          />
        </div>
        <div className="field">
          <label htmlFor="p-body">Full case study / project notes (Markdown supported)</label>
          <textarea
            id="p-body"
            name="body"
            className="admin-textarea-tall"
            defaultValue={current?.body ?? ""}
            placeholder={
              "## Problem\nWhat needed solving…\n\n## Approach\n- Step one\n- Step two\n\n```bash\ncode samples work too\n```"
            }
          />
        </div>
        <div className="admin-form-grid">
          <div className="field">
            <label htmlFor="p-repo">Repository URL (GitHub / source code)</label>
            <input
              id="p-repo"
              name="repo_url"
              type="url"
              defaultValue={current?.repo_url ?? ""}
              placeholder="https://github.com/…"
            />
          </div>
          <div className="field">
            <label htmlFor="p-live">Project URL (live website / demo)</label>
            <input
              id="p-live"
              name="live_url"
              type="url"
              defaultValue={current?.live_url ?? ""}
              placeholder="https://…"
            />
          </div>
          <div className="field">
            <label htmlFor="p-cover-ext">Cover image URL (optional alternative)</label>
            <input
              id="p-cover-ext"
              name="cover_image_external"
              type="url"
              defaultValue=""
              placeholder="Only if you are not uploading one"
            />
          </div>
          <div className="field">
            <label htmlFor="p-video-ext">Video URL (optional external link)</label>
            <input
              id="p-video-ext"
              name="video_url_external"
              type="url"
              defaultValue=""
              placeholder="Only if you are not uploading one"
            />
          </div>
        </div>
        <ProjectVideoUpload currentImage={current?.cover_image ?? ""} currentVideo={current?.video_url ?? ""} />
        <div className="admin-form-grid">
          <div className="field">
            <label htmlFor="p-tags">Tags (comma separated)</label>
            <input
              id="p-tags"
              name="tags"
              defaultValue={current?.tags?.join(", ") ?? ""}
              placeholder="Linux, Python, SIEM"
            />
          </div>
          <div className="field">
            <label htmlFor="p-order">Display order (lower appears first)</label>
            <input id="p-order" name="sort_order" type="number" defaultValue={current?.sort_order ?? 0} />
          </div>
        </div>
        <div className="admin-check-row">
          <label className="admin-check">
            <input name="featured" type="checkbox" defaultChecked={current?.featured ?? false} /> Featured
          </label>
          <label className="admin-check">
            <input name="published" type="checkbox" defaultChecked={current?.status === "published"} /> Published
          </label>
        </div>
        <div className="admin-form-actions">
          <button className="button">Save project</button>
          <Link className="button" href="/admin/projects">
            Clear form
          </Link>
        </div>
      </form>

      <h2 className="pixel admin-subtitle">Existing projects ({projects?.length ?? 0})</h2>
      <div className="admin-list">
        {projects?.map((p) => (
          <div key={p.id} className="card admin-entry admin-entry-row">
            <div>
              <strong>{p.title}</strong>
              <div className="muted admin-small">
                {p.category} · /projects/{slugify(p.slug)} · {p.status}
              </div>
            </div>
            <EntryActions
              editHref={`/admin/projects?edit=${p.id}`}
              deleteAction={deleteProject}
              id={p.id}
              label={p.title}
            />
          </div>
        ))}
      </div>
    </AdminShell>
  );
}
