"use server";

import { checked, failTo, optionalText, requireAdmin, succeedTo, text } from "@/lib/admin";

const PAGE = "/admin/experience";

export async function saveExperience(form: FormData) {
  const { supabase } = await requireAdmin();
  const id = text(form, "id");
  const isCurrent = checked(form, "current");
  const payload = {
    title: text(form, "title"),
    organization: text(form, "organization"),
    category: text(form, "category"),
    description: text(form, "description"),
    start_date: optionalText(form, "start_date"),
    end_date: isCurrent ? null : optionalText(form, "end_date"),
    // Both columns exist in the live database; keep them in step.
    current: isCurrent,
    is_current: isCurrent,
  };
  if (!payload.title || !payload.category) failTo(PAGE, "Role title and career path are required.");

  const { error } = id
    ? await supabase.from("experiences").update(payload).eq("id", id)
    : await supabase.from("experiences").insert(payload);
  if (error) failTo(PAGE, error.message);
  succeedTo(PAGE, "Experience saved.");
}

export async function deleteExperience(form: FormData) {
  const { supabase } = await requireAdmin();
  const { error } = await supabase.from("experiences").delete().eq("id", text(form, "id"));
  if (error) failTo(PAGE, error.message);
  succeedTo(PAGE, "Experience deleted.");
}
