import Link from "next/link";
import { requireAdmin } from "@/lib/admin";
import { displayDate } from "@/lib/site";
import { AdminShell, EntryActions } from "../admin-shell";
import { deleteCertificate, saveCertificate } from "./actions";

type Search = Promise<{ edit?: string; error?: string; saved?: string }>;

export default async function CertificatesPage({ searchParams }: { searchParams: Search }) {
  const { supabase, user } = await requireAdmin();
  const sp = await searchParams;
  const { data: items } = await supabase.from("certificates").select("*").order("issue_date", { ascending: false });
  const current = sp.edit ? items?.find((x) => x.id === sp.edit) : null;

  return (
    <AdminShell
      current="/admin/certificates"
      email={user.email}
      eyebrow="Content / Certificates"
      title="CERTIFICATES"
      error={sp.error}
      saved={sp.saved}
    >
      <form action={saveCertificate} className="admin-form" key={current?.id ?? "new"}>
        <h2 className="pixel admin-subtitle">{current ? "Edit certificate" : "Add certificate"}</h2>
        <input type="hidden" name="id" value={current?.id ?? ""} />
        <div className="admin-form-grid">
          <div className="field">
            <label htmlFor="c-name">Certificate name *</label>
            <input id="c-name" name="name" defaultValue={current?.name ?? ""} required />
          </div>
          <div className="field">
            <label htmlFor="c-issuer">Issuing organisation *</label>
            <input id="c-issuer" name="issuer" defaultValue={current?.issuer ?? ""} required />
          </div>
          <div className="field">
            <label htmlFor="c-issue">Issue date</label>
            <input id="c-issue" type="date" name="issue_date" defaultValue={current?.issue_date ?? ""} />
          </div>
          <div className="field">
            <label htmlFor="c-expiry">Expiry date</label>
            <input id="c-expiry" type="date" name="expiry_date" defaultValue={current?.expiry_date ?? ""} />
          </div>
          <div className="field">
            <label htmlFor="c-credid">Credential ID</label>
            <input id="c-credid" name="credential_id" defaultValue={current?.credential_id ?? ""} />
          </div>
          <div className="field">
            <label htmlFor="c-url">Credential URL</label>
            <input id="c-url" type="url" name="credential_url" defaultValue={current?.credential_url ?? ""} />
          </div>
        </div>
        <div className="field">
          <label htmlFor="c-desc">Description</label>
          <textarea id="c-desc" name="description" defaultValue={current?.description ?? ""} />
        </div>
        <div className="field admin-field-narrow">
          <label htmlFor="c-order">Display order (lower appears first)</label>
          <input id="c-order" type="number" name="sort_order" defaultValue={current?.sort_order ?? 0} />
        </div>
        <label className="admin-check">
          <input type="checkbox" name="visible" defaultChecked={current?.visible ?? true} /> Visible on the site
        </label>
        <div className="admin-form-actions">
          <button className="button">{current ? "Save changes" : "Add certificate"}</button>
          <Link className="button" href="/admin/certificates">
            Clear form
          </Link>
        </div>
      </form>

      <h2 className="pixel admin-subtitle">Entries ({items?.length ?? 0})</h2>
      <div className="admin-list">
        {items?.map((x) => (
          <div key={x.id} className="card admin-entry">
            <strong>{x.name}</strong>
            <p className="muted admin-small">
              {x.issuer} · {displayDate(x.issue_date) || "Date not set"} · {x.visible ? "Visible" : "Hidden"}
            </p>
            {x.description && <p className="admin-small">{x.description}</p>}
            <EntryActions
              editHref={`/admin/certificates?edit=${x.id}`}
              deleteAction={deleteCertificate}
              id={x.id}
              label={x.name}
            />
          </div>
        ))}
      </div>
    </AdminShell>
  );
}
