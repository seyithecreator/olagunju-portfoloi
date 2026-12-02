import "server-only";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

/**
 * Confirms the signed-in user is an allowlisted administrator.
 * Not signed in -> /admin/login. Signed in but not an admin -> /admin (which explains why).
 * RLS remains the real data boundary; this keeps the UI and actions honest.
 */
export async function requireAdmin() {
  const supabase = await createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();
  if (authError || !user) redirect("/admin/login");

  const { data: admin, error } = await supabase
    .from("admin_users")
    .select("user_id")
    .eq("user_id", user.id)
    .maybeSingle();
  if (error) throw new Error(`Administrator check failed: ${error.message}`);
  if (!admin) redirect("/admin");

  return { supabase, user };
}

/** Redirects back to an admin page with an error banner. */
export function failTo(path: string, message: string): never {
  redirect(`${path}?error=${encodeURIComponent(message)}`);
}

/** Redirects back to an admin page with a success banner. */
export function succeedTo(path: string, message = "Changes saved."): never {
  redirect(`${path}?saved=${encodeURIComponent(message)}`);
}

export const text = (form: FormData, key: string) => String(form.get(key) ?? "").trim();
export const optionalText = (form: FormData, key: string) => text(form, key) || null;
export const checked = (form: FormData, key: string) => form.get(key) === "on";
export const integer = (form: FormData, key: string) => {
  const value = Number.parseInt(text(form, key), 10);
  return Number.isFinite(value) ? value : 0;
};
