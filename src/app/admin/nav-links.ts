import {
  Award,
  BriefcaseBusiness,
  FolderKanban,
  Images,
  Layers3,
  LayoutDashboard,
  Settings2,
  Sparkles,
  type LucideIcon,
} from "lucide-react";

export const ADMIN_LINKS: { href: string; label: string; Icon: LucideIcon }[] = [
  { href: "/admin", label: "Overview", Icon: LayoutDashboard },
  { href: "/admin/sections", label: "Career paths & sections", Icon: Layers3 },
  { href: "/admin/projects", label: "Projects", Icon: FolderKanban },
  { href: "/admin/certificates", label: "Certificates", Icon: Award },
  { href: "/admin/experience", label: "Experience", Icon: BriefcaseBusiness },
  { href: "/admin/skills", label: "Skills", Icon: Sparkles },
  { href: "/admin/media", label: "Media library", Icon: Images },
  { href: "/admin/settings", label: "Site settings", Icon: Settings2 },
];
