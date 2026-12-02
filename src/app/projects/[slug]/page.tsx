import type { Metadata } from "next";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import { ArrowLeft, ArrowUpRight, Play } from "lucide-react";
import { CoverImage } from "@/components/cover-image";
import { Markdown } from "@/components/markdown";
import { SiteFooter, SiteHeader } from "@/components/site-chrome";
import { getProjectBySlug, getProjectSections } from "@/lib/data";
import { getSiteSettings, jsonLd, PERSON_NAME, SITE_URL, slugify } from "@/lib/site";

type Params = Promise<{ slug: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const project = await getProjectBySlug((await params).slug);
  if (!project) return { title: "Project not found", robots: { index: false, follow: false } };

  const [primary] = await getProjectSections(project.id, project.category);
  const description = (project.summary || `Explore the ${project.title} project by ${PERSON_NAME}.`)
    .replace(/\s+/g, " ")
    .slice(0, 160);
  const canonical = `/projects/${slugify(project.slug)}`;
  const title = `${project.title} | ${primary?.title ?? project.category} Project`;
  const images = project.cover_image
    ? [{ url: project.cover_image, alt: `${project.title} project preview` }]
    : undefined;

  return {
    title,
    description,
    alternates: { canonical },
    // With no cover image, the site-wide generated card (opengraph-image.tsx) is used.
    openGraph: { type: "article", url: canonical, title, description, ...(images ? { images } : {}) },
    twitter: { card: "summary_large_image", title, description, ...(images ? { images: [images[0].url] } : {}) },
  };
}

export default async function ProjectPage({ params }: { params: Params }) {
  const { slug } = await params;
  const p = await getProjectBySlug(slug);
  if (!p) notFound();

  // One address per project: send old/loose URLs (e.g. "invoice%20maker") to the canonical slug.
  const canonicalSlug = slugify(p.slug);
  if (decodeURIComponent(slug) !== canonicalSlug) permanentRedirect(`/projects/${canonicalSlug}`);

  const [settings, sections] = await Promise.all([getSiteSettings(), getProjectSections(p.id, p.category)]);
  const primary = sections[0];

  const projectUrl = `${SITE_URL}/projects/${canonicalSlug}`;
  const schema = {
    "@context": "https://schema.org",
    "@type": "CreativeWork",
    "@id": `${projectUrl}#creativework`,
    name: p.title,
    description: p.summary || `A project by ${PERSON_NAME}.`,
    url: projectUrl,
    inLanguage: "en",
    creator: { "@id": `${SITE_URL}/#person` },
    ...(primary ? { genre: primary.title } : {}),
    ...(p.tags?.length ? { keywords: p.tags.join(", ") } : {}),
    ...(p.cover_image ? { image: p.cover_image } : {}),
    ...(p.published_at ? { datePublished: p.published_at } : {}),
    mainEntityOfPage: projectUrl,
  };

  return (
    <main>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(schema) }} />
      <SiteHeader name={settings.display_name} />

      <div className="wrap project-detail">
        <Link href={primary ? `/work/${primary.slug}` : "/#work"} className="career-back-link">
          <ArrowLeft size={14} strokeWidth={1.8} aria-hidden="true" />
          <span>Back to {primary?.title ?? "all work"}</span>
        </Link>

        <header className="project-detail-header">
          <div className="eyebrow">Project / {sections.map((s) => s.title).join(" · ") || p.category}</div>
          <h1 className="pixel project-detail-title">{p.title}</h1>
          <p className="project-detail-summary">{p.summary}</p>
          {p.tags && p.tags.length > 0 && (
            <ul className="project-detail-tags" aria-label="Tools and topics">
              {p.tags.map((tag) => (
                <li className="status" key={tag}>
                  {tag}
                </li>
              ))}
            </ul>
          )}
        </header>

        {p.video_url ? (
          <section className="project-media" aria-label="Project demo video">
            <figure className="project-media-card">
              <figcaption className="project-media-heading">
                <span>
                  <Play size={15} aria-hidden="true" /> Demo walkthrough
                </span>
                <span className="eyebrow">01 / VIDEO</span>
              </figcaption>
              <div className="project-media-frame">
                {/* No autoplay: the visitor chooses to play, and only metadata loads up front. */}
                <video src={p.video_url} controls playsInline preload="metadata" poster={p.cover_image ?? undefined} />
              </div>
            </figure>
          </section>
        ) : p.cover_image ? (
          <section className="project-media" aria-label="Project image preview">
            <figure className="project-media-card">
              <figcaption className="project-media-heading">
                <span>Project preview</span>
                <span className="eyebrow">01 / IMAGE</span>
              </figcaption>
              <div className="project-media-frame">
                <CoverImage
                  src={p.cover_image}
                  alt={`${p.title} project preview`}
                  sizes="(max-width: 760px) 100vw, 760px"
                  fit="contain"
                  priority
                />
              </div>
            </figure>
          </section>
        ) : null}

        <article className="project-detail-body">
          <Markdown>{p.body || p.summary}</Markdown>
        </article>

        {(p.repo_url || p.live_url) && (
          <section className="project-detail-actions" aria-label="Project links">
            <div>
              <div className="eyebrow">Explore further</div>
              <p className="muted">View the source or open the live project.</p>
            </div>
            <div className="project-detail-buttons">
              {p.repo_url && (
                <a className="button" href={p.repo_url} target="_blank" rel="noreferrer">
                  Repository <ArrowUpRight size={14} strokeWidth={1.8} aria-hidden="true" />
                </a>
              )}
              {p.live_url && (
                <a className="button button-primary" href={p.live_url} target="_blank" rel="noreferrer">
                  Visit project <ArrowUpRight size={14} strokeWidth={1.8} aria-hidden="true" />
                </a>
              )}
            </div>
          </section>
        )}
      </div>

      <SiteFooter settings={settings} />
    </main>
  );
}
