# Olagunju Oluwaseyi Portfolio

A dark, reference-inspired portfolio starter for Technology & IT, Cybersecurity, and Production. Built with Next.js App Router, TypeScript, Tailwind CSS, Supabase Auth/Postgres/Storage, and designed for Vercel.

## Included

- Responsive public landing page and discipline pages
- Dynamic published project pages
- Admin login with Supabase Auth
- Admin authorization backed by `admin_users` and RLS (not merely a hidden route)
- Project CRUD: draft/publish, multiple career sections, summary, Markdown case study, cover image/video upload, tags, links, featured state and ordering
- Career sections, experience, skills and certificates CRUD
- Site settings editor (name, location, hero introduction, footer tagline, contact links — all used on the live site)
- Media library upload UI
- SQL schema and storage policies
- SEO: per-page metadata, JSON-LD, sitemap, generated social preview image

## 1. Create Supabase project

1. Create a project at https://supabase.com.
2. Open **SQL Editor**, paste `supabase/schema.sql`, and run it.
3. In **Authentication → Users**, create your admin user. Disable public signups if you do not need public account creation.
4. Copy the user's UUID, then run this SQL using the actual UUID:

```sql
insert into public.admin_users (user_id) values ('YOUR-AUTH-USER-UUID');
```

5. In **Project Settings → API**, copy the Project URL and publishable/anon key. Never expose a service-role key in browser code or commit it to Git.

## 2. Configure locally

```bash
cp .env.example .env.local
npm install
npm run dev
```

Fill `.env.local` with your Supabase project URL and publishable/anon key. Visit `http://localhost:3000`. Admin login is at `/admin/login`.

Useful scripts:

| Command | What it does |
| --- | --- |
| `npm run dev` | Local development server |
| `npm run check` | Type check, lint and formatting check (the same checks CI runs) |
| `npm run format` | Format all code with Prettier |
| `npm run build` | Production build |

GitHub Actions runs the checks and a production build on every push and pull request (`.github/workflows/ci.yml`).

## 3. Deploy to Vercel

1. Push this folder to a new GitHub repository.
2. Import the repository in https://vercel.com/new.
3. Add `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` (and, once you have a custom domain, `NEXT_PUBLIC_SITE_URL`) in Vercel Project → Settings → Environment Variables for Preview and Production.
4. Deploy. After every push to the connected branch, Vercel will build and deploy automatically.
5. Test `/admin/login`, add your admin UUID, create a draft project, publish it, and confirm it appears publicly.

## Content model

- `portfolio_sections`: career paths shown on the homepage and at `/work/<slug>`
- `projects` + `project_sections`: projects, each linked to one or more sections. The case study (`body`) supports Markdown.
- `experiences`: roles, contributions and dates
- `skills`: skills grouped by discipline
- `site_settings`: personal headline, bio and contact links
- `admin_users`: explicitly allowlisted CMS administrators
- `certificates`: credentials and courses
- `media_assets`: index of uploaded project media
- `portfolio-assets` storage bucket: assets intended for public display

`supabase/schema.sql` sets this up on a fresh project. For the existing live project, take an exact snapshot with `npx supabase db dump --schema public` and make future changes as migrations.

## Security notes

- Keep the service-role key out of the client and out of Git.
- RLS is the real data boundary; the UI's admin check is an additional layer.
- The public media bucket is only for assets you intend to publish. Do not upload private CVs, identity documents, confidential client footage or sensitive security-lab evidence there. For private files, create a separate private bucket with authenticated, short-lived signed URLs.
- Use MFA on the admin account where available and a strong unique password.
- The SQL schema is intended to be run once on a fresh Supabase project. If you rerun it, policies may report that they already exist; do not blindly remove policies on a live database. The `is_portfolio_admin()` security-definer function is used by RLS policies to avoid recursive checks against the admin roster.

## Before calling it production-complete

This is a working starter, not a fully audited commercial CMS. Add rate limiting and security headers, error boundaries/toasts, image optimization, edit forms for experience/skills, richer rich-text editing, video hosting integration, and automated tests before relying on it for critical content. The initial media uploader uploads files and lists their names; copy the asset's public URL from Supabase Storage into a project's cover-image field. Do not treat an untested deployment as secure merely because RLS is enabled.
