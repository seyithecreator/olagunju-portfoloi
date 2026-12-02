"use server";

import { failTo, optionalText, checked, integer, requireAdmin, succeedTo, text } from "@/lib/admin";

const PAGE = "/admin/certificates";

export async function saveCertificate(form: FormData) {
  const { supabase } = await requireAdmin();
  const id = text(form, "id");
  const payload = {
    name: text(form, "name"),
    issuer: text(form, "issuer"),
    issue_date: optionalText(form, "issue_date"),
    expiry_date: optionalText(form, "expiry_date"),
    credential_id: text(form, "credential_id"),
    credential_url: optionalText(form, "credential_url"),
    description: text(form, "description"),
    sort_order: integer(form, "sort_order"),
    visible: checked(form, "visible"),
  };
  if (!payload.name || !payload.issuer) failTo(PAGE, "Certificate name and issuing organisation are required.");

  const { error } = id
    ? await supabase.from("certificates").update(payload).eq("id", id)
    : await supabase.from("certificates").insert(payload);
  if (error) failTo(PAGE, error.message);
  succeedTo(PAGE, "Certificate saved.");
}

export async function deleteCertificate(form: FormData) {
  const { supabase } = await requireAdmin();
  const { error } = await supabase.from("certificates").delete().eq("id", text(form, "id"));
  if (error) failTo(PAGE, error.message);
  succeedTo(PAGE, "Certificate deleted.");
}
