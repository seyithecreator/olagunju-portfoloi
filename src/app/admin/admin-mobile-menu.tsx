"use client";

import Link from "next/link";
import { ArrowUpRight, ChevronDown, Layers3, LogOut } from "lucide-react";
import { signOut } from "./actions";
import { ADMIN_LINKS } from "./nav-links";

export function AdminMobileMenu({ current }: { current: string }) {
  return (
    <details className="admin-mobile-menu">
      <summary>
        <span className="admin-menu-summary-icon">
          <Layers3 size={17} />
        </span>
        <span>Navigate CMS</span>
        <ChevronDown className="admin-menu-chevron" size={16} />
      </summary>
      <nav className="admin-mobile-menu-links" aria-label="CMS navigation">
        {ADMIN_LINKS.map(({ href, label, Icon }) => (
          <Link
            key={href}
            href={href}
            aria-current={href === current ? "page" : undefined}
            className={href === current ? "admin-active-link" : ""}
          >
            <Icon size={17} strokeWidth={1.7} />
            <span>{label}</span>
            {href === current ? (
              <span className="admin-current-mark">CURRENT</span>
            ) : (
              <ArrowUpRight size={13} className="admin-nav-arrow" />
            )}
          </Link>
        ))}
        <div className="admin-mobile-menu-divider" />
        <form action={signOut} className="admin-mobile-signout-form">
          <button type="submit" className="admin-mobile-signout">
            <LogOut size={17} strokeWidth={1.7} />
            <span>Sign out</span>
            <ArrowUpRight size={13} className="admin-nav-arrow" />
          </button>
        </form>
      </nav>
    </details>
  );
}
