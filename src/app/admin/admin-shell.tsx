import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { signOut } from "./actions";
import { AdminMobileMenu } from "./admin-mobile-menu";
import { ADMIN_LINKS } from "./nav-links";

/** Shared CMS frame: one sidebar on desktop, one dropdown + bottom bar on mobile. */
export function AdminShell({
  current,
  email,
  eyebrow,
  title,
  intro,
  error,
  saved,
  actions,
  children,
}: {
  current: string;
  email?: string | null;
  eyebrow: string;
  title: string;
  intro?: React.ReactNode;
  error?: string;
  saved?: string;
  actions?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <main className="admin-shell">
      <aside className="admin-nav">
        <Link href="/admin" className="pixel admin-brand">
          O/ CMS
        </Link>
        <span className="eyebrow">Portfolio workspace</span>
        <nav className="admin-nav-list admin-nav-list-desktop" aria-label="CMS navigation">
          {ADMIN_LINKS.map(({ href, label, Icon }) => (
            <Link
              key={href}
              href={href}
              aria-current={href === current ? "page" : undefined}
              className={href === current ? "admin-active-link" : ""}
            >
              <Icon size={16} strokeWidth={1.7} aria-hidden="true" className="admin-nav-icon" />
              {label}
            </Link>
          ))}
          <Link href="/" target="_blank">
            <ArrowUpRight size={16} strokeWidth={1.7} aria-hidden="true" className="admin-nav-icon" />
            View live site
          </Link>
        </nav>
        <AdminMobileMenu current={current} />
        <div className="admin-account">
          <span className="eyebrow">Signed in as</span>
          <span className="admin-account-email">{email}</span>
          <form action={signOut}>
            <button className="button">
              Sign out <ArrowUpRight size={14} strokeWidth={1.8} />
            </button>
          </form>
        </div>
      </aside>
      <section className="admin-content">
        <div className="admin-topline">
          <div>
            <div className="eyebrow">{eyebrow}</div>
            <h1 className="pixel admin-title">
              {title}
              <span className="neon-text">.</span>
            </h1>
            {intro && <p className="muted admin-intro">{intro}</p>}
          </div>
          {actions}
        </div>
        {error && (
          <p role="alert" className="admin-banner admin-banner-error">
            {error}
          </p>
        )}
        {saved && (
          <p role="status" className="admin-banner admin-banner-ok">
            {saved === "1" ? "Changes saved." : saved}
          </p>
        )}
        {children}
      </section>
    </main>
  );
}

export function EntryActions({
  editHref,
  deleteAction,
  id,
  label,
}: {
  editHref: string;
  deleteAction: (form: FormData) => Promise<void>;
  id: string;
  label: string;
}) {
  return (
    <div className="admin-entry-actions">
      <Link className="button" href={editHref}>
        Edit
      </Link>
      <form action={deleteAction}>
        <input type="hidden" name="id" value={id} />
        <button className="button button-danger" aria-label={`Delete ${label}`}>
          Delete
        </button>
      </form>
    </div>
  );
}
