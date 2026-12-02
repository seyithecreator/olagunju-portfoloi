"use server";

import { checked, failTo, integer, optionalText, requireAdmin, succeedTo, text } from "@/lib/admin";
import { slugify } from "@/lib/site";

const PAGE = "/admin/projects";

export async function saveProject(form: FormData) {
  const { supabase } = await requireAdmin();
  const id = text(form, "id");
  const title = text(form, "title");
  const slug = slugify(text(form, "slug"));
  if (!title || !slug) failTo(PAGE, "Title and slug are required.");

  const careerSections = form.getAll("career_sections").map(String).filter(Boolean);
  if (!careerSections.length) failTo(PAGE, "Select at least one career path.");

  const published = checked(form, "published");

  // Keep the original publish date when re-saving a project that was already published.
  let publishedAt: string | null = null;
  if (published) {
    if (id) {
      const { data: existing } = await supabase
        .from("projects")
        .select("status,published_at")
        .eq("id", id)
        .maybeSingle();
      publishedAt =
        existing?.status === "published" && existing.published_at ? existing.published_at : new Date().toISOString();
    } else {
      publishedAt = new Date().toISOString();
    }
  }

  const payload = {
    title,
    slug,
    category: careerSections[0],
    summary: text(form, "summary"),
    body: text(form, "body"),
    cover_image: optionalText(form, "cover_image_external") ?? optionalText(form, "cover_image"),
    repo_url: optionalText(form, "repo_url"),
    live_url: optionalText(form, "live_url"),
    video_url: optionalText(form, "video_url_external") ?? optionalText(form, "video_url"),
    tags: text(form, "tags")
      .split(",")
      .map((x) => x.trim())
      .filter(Boolean),
    featured: checked(form, "featured"),
    status: published ? "published" : "draft",
    sort_order: integer(form, "sort_order"),
    published_at: publishedAt,
    updated_at: new Date().toISOString(),
  };

  let projectId = id;
  if (id) {
    const { error } = await supabase.from("projects").update(payload).eq("id", id);
    if (error) failTo(`${PAGE}`, error.message);
  } else {
    const { data, error } = await supabase.from("projects").insert(payload).select("id").single();
    if (error) failTo(PAGE, error.message);
    projectId = data.id;
  }

  const { error: clearError } = await supabase.from("project_sections").delete().eq("project_id", projectId);
  if (clearError) failTo(PAGE, clearError.message);
  const { error: linkError } = await supabase
    .from("project_sections")
    .insert(careerSections.map((section_slug) => ({ project_id: projectId, section_slug })));
  if (linkError) failTo(PAGE, linkError.message);

  succeedTo(PAGE, "Project saved.");
}

export async function deleteProject(form: FormData) {
  const { supabase } = await requireAdmin();
  const { error } = await supabase.from("projects").delete().eq("id", text(form, "id"));
  if (error) failTo(PAGE, error.message);
  succeedTo(PAGE, "Project deleted.");
}
