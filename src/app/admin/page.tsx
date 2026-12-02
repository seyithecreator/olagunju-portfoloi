import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowUpRight } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { signOut } from "./actions";
import { AdminShell } from "./admin-shell";

export default async function AdminPage() {
  // This page can't use requireAdmin(): non-admins are sent here, so it must explain instead of redirecting.
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/admin/login");

  const { data: admin } = await supabase.from("admin_users").select("user_id").eq("user_id", user.id).maybeSingle();
  if (!admin) {
    return (
      <main className="wrap admin-denied">
        <div className="eyebrow">Access restricted / 403</div>
        <h1 className="pixel">NOT AUTHORIZED</h1>
        <p className="muted">
          This account is signed in but has not been granted portfolio administrator access. Add its user ID to the{" "}
          <code>admin_users</code> table in the Supabase SQL editor, then refresh this page.
        </p>
        <p className="admin-denied-email">Signed in as {user.email}</p>
        <form action={signOut}>
          <button className="button">Sign out</button>
        </form>
      </main>
    );
  }

  const [{ count: projects }, { count: experience }, { count: skills }, { count: certificates }] = await Promise.all([
    supabase.from("projects").select("id", { count: "exact", head: true }),
    supabase.from("experiences").select("id", { count: "exact", head: true }),
    supabase.from("skills").select("id", { count: "exact", head: true }),
    supabase.from("certificates").select("id", { count: "exact", head: true }),
  ]);

  const stats = [
    { label: "Projects", count: projects ?? 0, href: "/admin/projects", note: "Case studies & work" },
    { label: "Experience", count: experience ?? 0, href: "/admin/experience", note: "Roles & contributions" },
    { label: "Skills", count: skills ?? 0, href: "/admin/skills", note: "Tools & capabilities" },
    { label: "Certificates", count: certificates ?? 0, href: "/admin/certificates", note: "Credentials & learning" },
  ];

  return (
    <AdminShell
      current="/admin"
      email={user.email}
      eyebrow="Workspace / Overview"
      title="CONTROL ROOM"
      intro="Your portfolio content, organised in one place."
      actions={
        <Link className="button" href="/" target="_blank">
          View live portfolio <ArrowUpRight size={14} strokeWidth={1.8} />
        </Link>
      }
    >
      <div className="admin-stats-grid">
        {stats.map((item, index) => (
          <Link href={item.href} key={item.label} className="admin-stat" style={{ animationDelay: `${index * 80}ms` }}>
            <span className="eyebrow">{item.label}</span>
            <span className="admin-stat-number">{String(item.count).padStart(2, "0")}</span>
            <span className="muted admin-small">{item.note}</span>
            <span className="eyebrow">Manage collection ↗</span>
          </Link>
        ))}
      </div>
      <div className="admin-dashboard-lower">
        <div className="admin-note">
          <div className="eyebrow">Suggested workflow</div>
          <h2 className="pixel admin-subtitle">MAKE IT VISIBLE.</h2>
          <p className="muted admin-body-copy">
            Create or update a project, add a clear summary and relevant links, then publish it. Review the public page
            after changes to make sure the content displays as expected.
          </p>
          <Link className="button" href="/admin/projects">
            Manage projects <ArrowUpRight size={14} strokeWidth={1.8} />
          </Link>
        </div>
        <div className="card admin-quick">
          <div className="eyebrow">Quick actions</div>
          <div className="admin-quick-list">
            <Link className="button" href="/admin/sections">
              ＋ Manage career paths
            </Link>
            <Link className="button" href="/admin/projects">
              ＋ Add a project
            </Link>
            <Link className="button" href="/admin/experience">
              ＋ Add experience
            </Link>
            <Link className="button" href="/admin/skills">
              ＋ Add a skill
            </Link>
            <Link className="button" href="/admin/media">
              ↥ Upload media
            </Link>
          </div>
        </div>
      </div>
      <p className="muted admin-footnote">
        Changes saved here affect your portfolio data. Keep passwords, private client information and sensitive
        security-lab details out of public content.
      </p>
    </AdminShell>
  );
}
