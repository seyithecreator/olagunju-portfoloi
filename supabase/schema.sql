-- Olagunju Oluwaseyi portfolio schema
--
-- Matches the tables and columns the app uses, as found in the live project in Dec 2026.
-- The live database also has some older, unused columns (e.g. projects.area, projects.description,
-- projects.cover_image_url, projects.repository_url, projects.tools); they are left out here.
--
-- For a FRESH Supabase project: run this whole file once in the SQL editor, then create your
-- admin user in Auth and run:  insert into public.admin_users (user_id) values ('<AUTH-USER-UUID>');
--
-- For the EXISTING live project: don't re-run this file. Take an exact snapshot instead with
--   npx supabase db dump --schema public -f supabase/live-schema.sql
-- and make future changes as migration files (npx supabase migration new <name>).

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------------
-- Tables
-- ---------------------------------------------------------------------------
create table if not exists public.admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

-- Career paths / disciplines shown on the homepage and at /work/<slug>.
create table if not exists public.portfolio_sections (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text not null unique check (slug ~ '^[a-z0-9-]+$'),
  description text not null default '',
  icon_name text not null default 'briefcase-business',
  sort_order integer not null default 0,
  visible boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text not null unique,
  category text not null,                 -- primary section slug (first ticked in the CMS)
  summary text not null default '',
  body text,                              -- Markdown
  cover_image text,
  video_url text,
  repo_url text,
  live_url text,
  tags text[] not null default '{}',
  featured boolean not null default false,
  status text not null default 'draft' check (status in ('draft', 'published')),
  sort_order integer not null default 0,
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- A project can appear under several career sections.
create table if not exists public.project_sections (
  project_id uuid not null references public.projects(id) on delete cascade,
  section_slug text not null references public.portfolio_sections(slug) on update cascade on delete cascade,
  created_at timestamptz not null default now(),
  primary key (project_id, section_slug)
);

create table if not exists public.experiences (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  organization text not null default '',
  category text not null,                 -- section slug
  description text not null default '',
  start_date date,
  end_date date,
  current boolean not null default false,
  is_current boolean not null default false, -- kept in step with "current" by the CMS
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.skills (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  category text not null,                 -- section slug
  level text not null default '',
  proficiency_label text,
  description text,
  sort_order integer not null default 0,
  visible boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.certificates (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  issuer text not null,
  issue_date date,
  expiry_date date,
  credential_id text not null default '',
  credential_url text,
  description text not null default '',
  sort_order integer not null default 0,
  visible boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Index of uploaded project media (the files themselves live in the portfolio-assets bucket).
create table if not exists public.media_assets (
  id uuid primary key default gen_random_uuid(),
  file_name text not null,
  storage_path text not null,
  public_url text,
  mime_type text,
  file_size_bytes bigint,
  media_kind text not null default 'image',
  caption text,
  alt_text text,
  created_at timestamptz not null default now()
);

create table if not exists public.site_settings (
  id integer primary key default 1 check (id = 1),
  display_name text not null default 'Olagunju Oluwaseyi',
  headline text not null default 'Technology. Cybersecurity. Problem-solving.',
  bio text not null default '',
  email text not null default '',
  location text not null default 'Nigeria',
  github_url text not null default '',
  linkedin_url text not null default '',
  updated_at timestamptz not null default now()
);
insert into public.site_settings (id) values (1) on conflict (id) do nothing;

-- ---------------------------------------------------------------------------
-- Row level security
-- ---------------------------------------------------------------------------
alter table public.admin_users enable row level security;
alter table public.portfolio_sections enable row level security;
alter table public.projects enable row level security;
alter table public.project_sections enable row level security;
alter table public.experiences enable row level security;
alter table public.skills enable row level security;
alter table public.certificates enable row level security;
alter table public.media_assets enable row level security;
alter table public.site_settings enable row level security;

-- SECURITY DEFINER avoids recursive RLS checks when policies ask whether a user is an admin.
create or replace function public.is_portfolio_admin() returns boolean
language sql stable security definer set search_path = ''
as $$ select exists (select 1 from public.admin_users where user_id = auth.uid()); $$;
revoke all on function public.is_portfolio_admin() from public;
grant execute on function public.is_portfolio_admin() to anon, authenticated;

create policy "admins read admin roster" on public.admin_users
  for select to authenticated using (public.is_portfolio_admin());

-- Public can read what the site shows; admins can read and change everything.
create policy "public reads visible sections" on public.portfolio_sections
  for select to anon, authenticated using (visible or public.is_portfolio_admin());
create policy "public reads published projects" on public.projects
  for select to anon, authenticated using (status = 'published' or public.is_portfolio_admin());
create policy "public reads project sections" on public.project_sections
  for select to anon, authenticated using (true);
create policy "public reads experiences" on public.experiences
  for select to anon, authenticated using (true);
create policy "public reads visible skills" on public.skills
  for select to anon, authenticated using (visible or public.is_portfolio_admin());
create policy "public reads visible certificates" on public.certificates
  for select to anon, authenticated using (visible or public.is_portfolio_admin());
create policy "public reads site settings" on public.site_settings
  for select to anon, authenticated using (true);
create policy "admins read media index" on public.media_assets
  for select to authenticated using (public.is_portfolio_admin());

create policy "admins write sections" on public.portfolio_sections
  for all to authenticated using (public.is_portfolio_admin()) with check (public.is_portfolio_admin());
create policy "admins write projects" on public.projects
  for all to authenticated using (public.is_portfolio_admin()) with check (public.is_portfolio_admin());
create policy "admins write project sections" on public.project_sections
  for all to authenticated using (public.is_portfolio_admin()) with check (public.is_portfolio_admin());
create policy "admins write experiences" on public.experiences
  for all to authenticated using (public.is_portfolio_admin()) with check (public.is_portfolio_admin());
create policy "admins write skills" on public.skills
  for all to authenticated using (public.is_portfolio_admin()) with check (public.is_portfolio_admin());
create policy "admins write certificates" on public.certificates
  for all to authenticated using (public.is_portfolio_admin()) with check (public.is_portfolio_admin());
create policy "admins write media index" on public.media_assets
  for all to authenticated using (public.is_portfolio_admin()) with check (public.is_portfolio_admin());
create policy "admins write site settings" on public.site_settings
  for all to authenticated using (public.is_portfolio_admin()) with check (public.is_portfolio_admin());

-- ---------------------------------------------------------------------------
-- Storage: public bucket for assets intentionally shown on the website
-- ---------------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('portfolio-assets', 'portfolio-assets', true, 26214400,
        array['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'video/mp4', 'video/webm', 'application/pdf'])
on conflict (id) do nothing;

create policy "public views portfolio assets" on storage.objects
  for select to anon, authenticated using (bucket_id = 'portfolio-assets');
create policy "admins upload portfolio assets" on storage.objects
  for insert to authenticated with check (bucket_id = 'portfolio-assets' and public.is_portfolio_admin());
create policy "admins update portfolio assets" on storage.objects
  for update to authenticated
  using (bucket_id = 'portfolio-assets' and public.is_portfolio_admin())
  with check (bucket_id = 'portfolio-assets' and public.is_portfolio_admin());
create policy "admins delete portfolio assets" on storage.objects
  for delete to authenticated using (bucket_id = 'portfolio-assets' and public.is_portfolio_admin());
