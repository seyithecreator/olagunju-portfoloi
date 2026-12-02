import { cache } from "react";
import { createClient } from "@/lib/supabase/server";
import { slugify } from "@/lib/site";

export type PortfolioProject = {
  id: string;
  title: string;
  slug: string;
  category: string;
  summary: string;
  body: string | null;
  cover_image: string | null;
  video_url: string | null;
  repo_url: string | null;
  live_url: string | null;
  tags: string[] | null;
  featured: boolean;
  published_at: string | null;
  updated_at: string | null;
  sort_order: number;
};

const byFeaturedThenOrder = (a: PortfolioProject, b: PortfolioProject) =>
  Number(b.featured) - Number(a.featured) || a.sort_order - b.sort_order;

/** Published projects, optionally limited to one career section. */
export async function getProjects(section?: string) {
  const supabase = await createClient();

  if (section) {
    // Career assignments live in project_sections: one project can belong to many careers.
    const { data, error } = await supabase
      .from("project_sections")
      .select("projects!inner(*)")
      .eq("section_slug", section)
      .eq("projects.status", "published");
    if (error) {
      console.error("Career project query failed:", error.message);
      return [] as PortfolioProject[];
    }
    const projects = (data ?? []).map((row) => row.projects as unknown as PortfolioProject).filter(Boolean);
    return projects.filter((p, i, all) => all.findIndex((x) => x.id === p.id) === i).sort(byFeaturedThenOrder);
  }

  const { data, error } = await supabase
    .from("projects")
    .select("*")
    .eq("status", "published")
    .order("featured", { ascending: false })
    .order("sort_order", { ascending: true });
  if (error) {
    console.error("Project query failed:", error.message);
    return [] as PortfolioProject[];
  }
  return (data ?? []) as PortfolioProject[];
}

/**
 * Finds a published project by URL slug. Exact match first; otherwise falls back to a loose
 * match on slug or title so older links (and legacy slugs containing spaces) still resolve.
 * The page then redirects to the canonical URL, so search engines only see one address.
 */
export const getProjectBySlug = cache(async (requested: string) => {
  const supabase = await createClient();
  const wanted = slugify(decodeURIComponent(requested));

  const { data: exact } = await supabase
    .from("projects")
    .select("*")
    .eq("status", "published")
    .eq("slug", wanted)
    .maybeSingle();
  if (exact) return exact as PortfolioProject;

  const { data: all, error } = await supabase.from("projects").select("*").eq("status", "published");
  if (error) console.error("Project lookup failed:", error.message);
  return (
    ((all ?? []) as PortfolioProject[]).find((p) => slugify(p.slug) === wanted || slugify(p.title) === wanted) ?? null
  );
});

/** The career sections a project is filed under (first = primary), with titles for display. */
export const getProjectSections = cache(async (projectId: string, fallbackSlug: string) => {
  const supabase = await createClient();
  const { data: links } = await supabase
    .from("project_sections")
    .select("section_slug,created_at")
    .eq("project_id", projectId)
    .order("created_at");
  const slugs = (links ?? []).map((l) => l.section_slug);
  if (!slugs.length) slugs.push(fallbackSlug);
  const { data: sections } = await supabase.from("portfolio_sections").select("slug,title,visible").in("slug", slugs);
  const visible = (sections ?? []).filter((s) => s.visible);
  // Prefer the project's own category as primary when it is one of the linked sections.
  visible.sort(
    (a, b) =>
      Number(b.slug === fallbackSlug) - Number(a.slug === fallbackSlug) ||
      slugs.indexOf(a.slug) - slugs.indexOf(b.slug),
  );
  return visible as { slug: string; title: string }[];
});

/** Map of section slug -> title, for showing friendly labels on cards. */
export const getSectionTitles = cache(async () => {
  const supabase = await createClient();
  const { data } = await supabase.from("portfolio_sections").select("slug,title");
  return Object.fromEntries((data ?? []).map((s) => [s.slug, s.title])) as Record<string, string>;
});
