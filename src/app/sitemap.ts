import type { MetadataRoute } from "next";
import { SITE_URL, slugify } from "@/lib/site";
import { createClient } from "@/lib/supabase/server";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const supabase = await createClient();
  const [{ data: projects, error: projectsError }, { data: sections, error: sectionsError }] = await Promise.all([
    supabase.from("projects").select("slug,updated_at").eq("status", "published"),
    supabase.from("portfolio_sections").select("slug,updated_at").eq("visible", true),
  ]);
  if (projectsError) console.error("Sitemap project lookup failed:", projectsError.message);
  if (sectionsError) console.error("Sitemap section lookup failed:", sectionsError.message);

  return [
    { url: SITE_URL, changeFrequency: "weekly", priority: 1 },
    ...(sections ?? []).map((section) => ({
      url: `${SITE_URL}/work/${section.slug}`,
      lastModified: section.updated_at ?? undefined,
      changeFrequency: "weekly" as const,
      priority: 0.8,
    })),
    ...(projects ?? []).map((project) => ({
      url: `${SITE_URL}/projects/${slugify(project.slug)}`,
      lastModified: project.updated_at ?? undefined,
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
  ];
}
