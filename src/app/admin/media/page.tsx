import { requireAdmin } from "@/lib/admin";
import { AdminShell } from "../admin-shell";
import { MediaLibrary } from "./media-library";

export default async function MediaPage() {
  const { user } = await requireAdmin();
  return (
    <AdminShell
      current="/admin/media"
      email={user.email}
      eyebrow="Assets / Supabase Storage"
      title="MEDIA LIBRARY"
      intro="Upload public portfolio assets, then copy an image URL into a project's cover image field. Files in this bucket are publicly accessible, so never upload private documents or confidential client material."
    >
      <MediaLibrary />
    </AdminShell>
  );
}
