import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { SiteSettings } from "@/lib/site";

const NAV = [
  ["Work", "work"],
  ["Disciplines", "disciplines"],
  ["Experience", "experience"],
  ["About", "about"],
  ["Contact", "contact"],
] as const;

/** Header used on every public page. On the homepage links are in-page anchors. */
export function SiteHeader({ onHome = false, name }: { onHome?: boolean; name: string }) {
  const href = (id: string) => (onHome ? `#${id}` : `/#${id}`);
  return (
    <header className="wrap site-header">
      <Link href="/" className="pixel brand-mark" aria-label={`${name} — home`}>
        O/
      </Link>
      <nav className="site-nav site-nav-desktop" aria-label="Main navigation">
        {NAV.map(([label, id]) => (
          <Link key={id} href={href(id)}>
            {label}
          </Link>
        ))}
      </nav>
      <details className="mobile-nav">
        <summary aria-label="Open navigation menu">
          <span className="mobile-nav-label">MENU</span>
          <span className="mobile-nav-lines">
            <i />
            <i />
          </span>
        </summary>
        <nav aria-label="Mobile main navigation">
          {NAV.map(([label, id]) => (
            <Link key={id} href={href(id)}>
              {label} <ArrowUpRight size={13} strokeWidth={1.8} />
            </Link>
          ))}
        </nav>
      </details>
    </header>
  );
}

export function SiteFooter({ settings, id }: { settings: SiteSettings; id?: string }) {
  const links = [
    settings.email && { label: "Email", href: `mailto:${settings.email}` },
    settings.github_url && { label: "GitHub", href: settings.github_url },
    settings.linkedin_url && { label: "LinkedIn", href: settings.linkedin_url },
  ].filter(Boolean) as { label: string; href: string }[];

  return (
    <footer id={id} className="rule">
      <div className="wrap site-footer">
        <div>
          <Link href="/" className="pixel site-footer-name">
            {settings.display_name.toUpperCase()}
            <span className="neon-text">.</span>
          </Link>
          <p className="muted site-footer-tagline">{settings.headline}</p>
        </div>
        <div className="footer-links">
          {links.map((link) => (
            <a
              key={link.label}
              href={link.href}
              {...(link.href.startsWith("mailto:") ? {} : { target: "_blank", rel: "noreferrer" })}
            >
              {link.label} <ArrowUpRight size={13} strokeWidth={1.8} />
            </a>
          ))}
        </div>
        <div className="eyebrow site-footer-meta">© {new Date().getFullYear()} / Built to evolve</div>
      </div>
    </footer>
  );
}
