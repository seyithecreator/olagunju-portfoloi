import { requireAdmin } from "@/lib/admin";
import { AdminShell } from "../admin-shell";
import { saveSettings } from "./actions";

type Search = Promise<{ error?: string; saved?: string }>;

export default async function SettingsPage({ searchParams }: { searchParams: Search }) {
  const { supabase, user } = await requireAdmin();
  const sp = await searchParams;
  const { data: settings } = await supabase.from("site_settings").select("*").eq("id", 1).maybeSingle();

  return (
    <AdminShell
      current="/admin/settings"
      email={user.email}
      eyebrow="Configuration / Site settings"
      title="SITE SETTINGS"
      intro="These values feed the public site: your name, the hero introduction, the footer tagline and the contact links."
      error={sp.error}
      saved={sp.saved}
    >
      <form action={saveSettings} className="admin-form">
        <div className="admin-form-grid">
          <div className="field">
            <label htmlFor="st-name">Display name</label>
            <input id="st-name" name="display_name" defaultValue={settings?.display_name ?? "Olagunju Oluwaseyi"} />
          </div>
          <div className="field">
            <label htmlFor="st-location">Location (shown in the hero)</label>
            <input id="st-location" name="location" defaultValue={settings?.location ?? "Nigeria"} />
          </div>
        </div>
        <div className="field">
          <label htmlFor="st-headline">Tagline (shown in the footer)</label>
          <input id="st-headline" name="headline" defaultValue={settings?.headline ?? ""} />
        </div>
        <div className="field">
          <label htmlFor="st-bio">Hero introduction (leave blank to keep the built-in text)</label>
          <textarea id="st-bio" name="bio" defaultValue={settings?.bio ?? ""} />
        </div>
        <div className="admin-form-grid">
          <div className="field">
            <label htmlFor="st-email">Contact email</label>
            <input id="st-email" name="email" type="email" defaultValue={settings?.email ?? ""} />
          </div>
          <div className="field">
            <label htmlFor="st-github">GitHub URL</label>
            <input id="st-github" name="github_url" type="url" defaultValue={settings?.github_url ?? ""} />
          </div>
          <div className="field">
            <label htmlFor="st-linkedin">LinkedIn URL</label>
            <input id="st-linkedin" name="linkedin_url" type="url" defaultValue={settings?.linkedin_url ?? ""} />
          </div>
        </div>
        <div className="admin-form-actions">
          <button className="button">Save settings</button>
        </div>
      </form>
    </AdminShell>
  );
}
