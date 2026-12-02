import { cache } from "react";
import { createClient } from "@/lib/supabase/server";

/** Public site URL. Set NEXT_PUBLIC_SITE_URL in Vercel when you move to a custom domain. */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://olagunju-portfoloi.vercel.app").replace(
  /\/$/,
  "",
);

export const PERSON_NAME = "Olagunju Oluwaseyi";

export type SiteSettings = {
  display_name: string;
  headline: string;
  bio: string;
  email: string;
  location: string;
  github_url: string;
  linkedin_url: string;
};

const DEFAULT_SETTINGS: SiteSettings = {
  display_name: PERSON_NAME,
  headline: "Technology. Cybersecurity. Problem-solving.",
  bio: "",
  email: "",
  location: "Nigeria",
  github_url: "https://github.com/seyithecreator",
  linkedin_url: "",
};

/** Site settings from the CMS, with sensible fallbacks. Cached per request. */
export const getSiteSettings = cache(async (): Promise<SiteSettings> => {
  const supabase = await createClient();
  const { data, error } = await supabase.from("site_settings").select("*").eq("id", 1).maybeSingle();
  if (error) console.error("Site settings query failed:", error.message);
  const pick = (key: keyof SiteSettings) =>
    (typeof data?.[key] === "string" && data[key].trim()) || DEFAULT_SETTINGS[key];
  return {
    display_name: pick("display_name"),
    headline: pick("headline"),
    bio: (data?.bio ?? "").trim(),
    email: (data?.email ?? "").trim(),
    location: pick("location"),
    github_url: pick("github_url"),
    linkedin_url: (data?.linkedin_url ?? "").trim(),
  };
});

/** Turns any stored slug (including legacy ones with spaces) into a URL-safe slug. */
export function slugify(value: string) {
  return value
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function displayDate(value: string | null | undefined) {
  if (!value) return "";
  const date = new Date(value.length === 10 ? `${value}T00:00:00Z` : value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString("en", { month: "short", year: "numeric", timeZone: "UTC" });
}

/** Serialise JSON-LD safely for a <script> tag. */
export function jsonLd(value: unknown) {
  return JSON.stringify(value).replace(/</g, "\\u003c");
}
