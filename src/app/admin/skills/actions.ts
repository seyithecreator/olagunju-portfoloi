"use server";

import { checked, failTo, integer, requireAdmin, succeedTo, text } from "@/lib/admin";

const PAGE = "/admin/skills";

export async function saveSkill(form: FormData) {
  const { supabase } = await requireAdmin();
  const id = text(form, "id");
  const payload = {
    name: text(form, "name"),
    category: text(form, "category"),
    level: text(form, "level"),
    description: text(form, "description") || null,
    sort_order: integer(form, "sort_order"),
    visible: checked(form, "visible"),
  };
  if (!payload.name || !payload.category) failTo(PAGE, "Skill name and career path are required.");

  const { error } = id
    ? await supabase.from("skills").update(payload).eq("id", id)
    : await supabase.from("skills").insert(payload);
  if (error) failTo(PAGE, error.message);
  succeedTo(PAGE, "Skill saved.");
}

export async function deleteSkill(form: FormData) {
  const { supabase } = await requireAdmin();
  const { error } = await supabase.from("skills").delete().eq("id", text(form, "id"));
  if (error) failTo(PAGE, error.message);
  succeedTo(PAGE, "Skill deleted.");
}
