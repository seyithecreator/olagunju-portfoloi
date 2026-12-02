import Link from "next/link";
import { requireAdmin } from "@/lib/admin";
import { AdminShell, EntryActions } from "../admin-shell";
import { deleteSection, saveSection } from "./actions";

type Search = Promise<{ edit?: string; error?: string; saved?: string }>;

const ICON_GROUPS: { label: string; options: [string, string][] }[] = [
  {
    label: "General & technology",
    options: [
      ["briefcase-business", "Briefcase — General career"],
      ["cpu", "CPU — Hardware / computing"],
      ["code-2", "Code — Software development"],
      ["terminal", "Terminal — Command line / Linux"],
      ["laptop", "Laptop — IT / computing"],
      ["monitor", "Monitor — Desktop / systems"],
      ["monitor-cog", "Monitor cog — IT support"],
      ["server", "Server — Infrastructure"],
      ["database", "Database — Data / databases"],
      ["network", "Network — Networking"],
      ["cloud", "Cloud — Cloud computing"],
      ["cloud-cog", "Cloud cog — Cloud engineering"],
      ["file-code", "File code — Programming"],
      ["git-branch", "Git branch — Dev workflows"],
      ["settings", "Settings — Engineering / operations"],
    ],
  },
  {
    label: "Cybersecurity & AI",
    options: [
      ["shield-check", "Shield check — Security"],
      ["shield-alert", "Shield alert — Security monitoring"],
      ["lock-keyhole", "Lock — Privacy / access control"],
      ["fingerprint", "Fingerprint — Identity / authentication"],
      ["key-round", "Key — Identity / credentials"],
      ["bug", "Bug — Testing / vulnerabilities"],
      ["bot", "Bot — Automation / AI"],
      ["brain-circuit", "Brain circuit — AI / machine learning"],
      ["flask-conical", "Flask — Research / experiments"],
      ["lightbulb", "Lightbulb — Innovation"],
    ],
  },
  {
    label: "Business & operations",
    options: [
      ["store", "Store — Retail / business"],
      ["shopping-cart", "Shopping cart — E-commerce"],
      ["boxes", "Boxes — Inventory / logistics"],
      ["package", "Package — Products / fulfilment"],
      ["truck", "Truck — Transport / delivery"],
      ["users", "Users — People / community"],
      ["calendar-check", "Calendar — Administration / planning"],
      ["mail", "Mail — Communication"],
      ["headset", "Headset — Customer support"],
    ],
  },
  {
    label: "Media & creative",
    options: [
      ["clapperboard", "Clapperboard — Film / production"],
      ["video", "Video — Video production"],
      ["camera", "Camera — Photography / camera work"],
      ["mic", "Microphone — Audio / presenting"],
      ["megaphone", "Megaphone — Marketing / promotion"],
      ["palette", "Palette — Design / creativity"],
      ["pen-tool", "Pen tool — Design / illustration"],
      ["image", "Image — Visual media"],
    ],
  },
  {
    label: "Education & other",
    options: [
      ["graduation-cap", "Graduation cap — Education"],
      ["wrench", "Wrench — Technical / hands-on work"],
      ["smartphone", "Smartphone — Mobile technology"],
    ],
  },
];

export default async function SectionsPage({ searchParams }: { searchParams: Search }) {
  const { supabase, user } = await requireAdmin();
  const sp = await searchParams;
  const { data: sections } = await supabase.from("portfolio_sections").select("*").order("sort_order");
  const current = sp.edit ? sections?.find((x) => x.id === sp.edit) : null;

  return (
    <AdminShell
      current="/admin/sections"
      email={user.email}
      eyebrow="Content / Sections"
      title="CAREER PATHS & SECTIONS"
      intro="Create custom areas such as Robotics, Retail, Education, Cloud or any other path. Use a short URL slug with lowercase letters, numbers and hyphens."
      error={sp.error}
      saved={sp.saved}
    >
      <form action={saveSection} className="admin-form" key={current?.id ?? "new"}>
        <h2 className="pixel admin-subtitle">{current ? "Edit section" : "Add a section"}</h2>
        <input type="hidden" name="id" value={current?.id ?? ""} />
        <div className="admin-form-grid">
          <div className="field">
            <label htmlFor="sec-title">Section name *</label>
            <input id="sec-title" name="title" defaultValue={current?.title ?? ""} required placeholder="Robotics" />
          </div>
          <div className="field">
            <label htmlFor="sec-slug">URL slug *</label>
            <input
              id="sec-slug"
              name="slug"
              defaultValue={current?.slug ?? ""}
              required
              placeholder="robotics"
              pattern="[a-z0-9-]+"
            />
          </div>
        </div>
        <div className="field">
          <label htmlFor="sec-desc">Description</label>
          <textarea
            id="sec-desc"
            name="description"
            defaultValue={current?.description ?? ""}
            placeholder="What this area covers"
          />
        </div>
        <div className="admin-form-grid">
          <div className="field">
            <label htmlFor="sec-icon">Career icon</label>
            <select id="sec-icon" name="icon_name" defaultValue={current?.icon_name ?? "briefcase-business"}>
              {ICON_GROUPS.map((group) => (
                <optgroup key={group.label} label={group.label}>
                  {group.options.map(([value, label]) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </optgroup>
              ))}
            </select>
          </div>
          <div className="field">
            <label htmlFor="sec-order">Display order (lower appears first)</label>
            <input id="sec-order" name="sort_order" type="number" defaultValue={current?.sort_order ?? 0} />
          </div>
        </div>
        <label className="admin-check">
          <input name="visible" type="checkbox" defaultChecked={current?.visible ?? true} /> Visible
        </label>
        <div className="admin-form-actions">
          <button className="button">Save section</button>
          <Link className="button" href="/admin/sections">
            Clear form
          </Link>
        </div>
      </form>

      <h2 className="pixel admin-subtitle">Sections ({sections?.length ?? 0})</h2>
      <div className="admin-list">
        {sections?.map((x) => (
          <div key={x.id} className="card admin-entry">
            <strong>{x.title}</strong>
            <p className="muted admin-small">
              /work/{x.slug} · {x.visible ? "Visible" : "Hidden"} · Order {x.sort_order}
            </p>
            {x.description && <p className="admin-small">{x.description}</p>}
            <EntryActions
              editHref={`/admin/sections?edit=${x.id}`}
              deleteAction={deleteSection}
              id={x.id}
              label={x.title}
            />
          </div>
        ))}
      </div>
    </AdminShell>
  );
}
