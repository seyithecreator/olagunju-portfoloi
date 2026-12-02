"use server";

import { revalidatePath } from "next/cache";
import { failTo, requireAdmin, succeedTo, text } from "@/lib/admin";

const PAGE = "/admin/settings";

export async function saveSettings(form: FormData) {
  const { supabase } = await requireAdmin();
  const payload = {
    id: 1,
    display_name: text(form, "display_name"),
    headline: text(form, "headline"),
    bio: text(form, "bio"),
    email: text(form, "email"),
    location: text(form, "location"),
    github_url: text(form, "github_url"),
    linkedin_url: text(form, "linkedin_url"),
  };

  const { error } = await supabase.from("site_settings").upsert(payload, { onConflict: "id" });
  if (error) failTo(PAGE, `Settings could not be saved: ${error.message}`);
  revalidatePath("/", "layout");
  succeedTo(PAGE, "Settings saved. The live site now uses them.");
}
