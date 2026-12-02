"use server";

import { checked, failTo, integer, requireAdmin, succeedTo, text } from "@/lib/admin";
import { slugify } from "@/lib/site";

const PAGE = "/admin/sections";

export async function saveSection(form: FormData) {
  const { supabase } = await requireAdmin();
  const id = text(form, "id");
  const title = text(form, "title");
  const slug = slugify(text(form, "slug"));
  if (!title || !slug) failTo(PAGE, "Section title and URL slug are required.");

  const payload = {
    title,
    slug,
    description: text(form, "description"),
    icon_name: text(form, "icon_name") || "briefcase-business",
    sort_order: integer(form, "sort_order"),
    visible: checked(form, "visible"),
  };
  const { error } = id
    ? await supabase.from("portfolio_sections").update(payload).eq("id", id)
    : await supabase.from("portfolio_sections").insert(payload);
  if (error) failTo(PAGE, error.message);
  succeedTo(PAGE, "Section saved.");
}

export async function deleteSection(form: FormData) {
  const { supabase } = await requireAdmin();
  const { error } = await supabase.from("portfolio_sections").delete().eq("id", text(form, "id"));
  if (error) failTo(PAGE, error.message);
  succeedTo(PAGE, "Section deleted.");
}
