import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { ProjectCard } from "@/components/project-card";
import { SectionIcon } from "@/components/section-icon";
import { SiteFooter, SiteHeader } from "@/components/site-chrome";
import { getProjects, getSectionTitles } from "@/lib/data";
import { displayDate, getSiteSettings, jsonLd, PERSON_NAME, SITE_URL, slugify } from "@/lib/site";
import { createClient } from "@/lib/supabase/server";
import { cache } from "react";

type Params = Promise<{ category: string }>;

const getSection = cache(async (slug: string) => {
  const supabase = await createClient();
  const { data } = await supabase
    .from("portfolio_sections")
    .select("title,slug,description,icon_name,visible")
    .eq("slug", slug)
    .maybeSingle();
  return data?.visible ? data : null;
});

const describe = (section: { title: string; description: string | null }) =>
  (section.description || `Explore ${section.title.toLowerCase()} projects, experience and skills by ${PERSON_NAME}.`)
    .replace(/\s+/g, " ")
    .slice(0, 160);

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const section = await getSection((await params).category);
  if (!section) return { title: "Page not found", robots: { index: false, follow: false } };

  const title = `${section.title} Projects and Experience`;
  const description = describe(section);
  const canonical = `/work/${section.slug}`;
  return {
    title,
    description,
    alternates: { canonical },
    openGraph: { type: "website", url: canonical, title, description },
    twitter: { card: "summary_large_image", title, description },
  };
}

export default async function CategoryPage({ params }: { params: Params }) {
  const { category } = await params;
  const section = await getSection(category);
  if (!section) notFound();

  const supabase = await createClient();
  const [settings, projects, titles, { data: experiences }, { data: skills }] = await Promise.all([
    getSiteSettings(),
    getProjects(category),
    getSectionTitles(),
    supabase
      .from("experiences")
      .select("id,title,organization,description,start_date,end_date,is_current,current")
      .eq("category", category)
      .order("start_date", { ascending: false }),
    supabase
      .from("skills")
      .select("id,name,level,proficiency_label,description,sort_order")
      .eq("category", category)
      .eq("visible", true)
      .order("sort_order", { ascending: true }),
  ]);

  const categoryUrl = `${SITE_URL}/work/${section.slug}`;
  const schema = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    "@id": `${categoryUrl}#webpage`,
    name: `${section.title} Projects and Experience`,
    description: describe(section),
    url: categoryUrl,
    inLanguage: "en",
    about: section.title,
    isPartOf: { "@id": `${SITE_URL}/#website` },
    mainEntity: {
      "@type": "ItemList",
      itemListElement: projects.map((project, index) => ({
        "@type": "ListItem",
        position: index + 1,
        name: project.title,
        url: `${SITE_URL}/projects/${slugify(project.slug)}`,
      })),
    },
  };

  let n = 0;
  const num = () => String(++n).padStart(2, "0");

  return (
    <main>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(schema) }} />
      <SiteHeader name={settings.display_name} />

      <section className="wrap career-hero">
        <div className="career-hero-copy">
          <Link href="/#disciplines" className="career-back-link">
            <ArrowLeft size={14} strokeWidth={1.8} aria-hidden="true" /> <span>All disciplines</span>
          </Link>
          <div className="eyebrow career-kicker">Portfolio / Area of practice</div>
          <h1 className="pixel career-title">
            {section.title}
            <span className="neon-text">.</span>
          </h1>
          <p className="career-description">
            {section.description || "A collection of projects, practical work and ongoing learning in this area."}
          </p>
          <a className="button button-primary career-cta" href="#career-work">
            Explore this work <ArrowUpRight size={14} />
          </a>
        </div>
        <div className="career-icon-stage" aria-hidden="true">
          <div className="career-icon-orbit career-icon-orbit-one" />
          <div className="career-icon-orbit career-icon-orbit-two" />
          <div className="career-icon-glow" />
          <SectionIcon name={section.icon_name} size={94} strokeWidth={1.15} className="career-main-icon" />
          <span className="career-icon-caption">AREA / {section.slug.toUpperCase()}</span>
        </div>
      </section>

      <section id="career-work" className="rule">
        <div className="wrap section-pad">
          <div className="section-heading">
            <div>
              <div className="eyebrow">{num()} / Selected work</div>
              <h2 className="pixel section-title">
                PROJECTS<span className="neon-text">.</span>
              </h2>
            </div>
            <span className="muted section-count">
              {projects.length} {projects.length === 1 ? "project" : "projects"}
            </span>
          </div>
          {projects.length === 0 ? (
            <div className="career-empty">
              <div className="career-empty-mark" aria-hidden="true">
                <SectionIcon name={section.icon_name} size={24} />
              </div>
              <h3 className="pixel">MORE WORK IN PROGRESS</h3>
              <p className="muted">Projects in this area will appear here as they are ready to share.</p>
              <Link className="button" href="/#disciplines">
                Explore other disciplines <ArrowUpRight size={14} />
              </Link>
            </div>
          ) : (
            <div className="project-grid">
              {projects.map((p, i) => (
                <ProjectCard key={p.id} project={p} label={titles[p.category] ?? p.category} priority={i < 2} />
              ))}
            </div>
          )}
        </div>
      </section>

      {experiences && experiences.length > 0 && (
        <section className="rule">
          <div className="wrap section-pad">
            <div className="eyebrow">{num()} / Professional journey</div>
            <h2 className="pixel section-title">
              EXPERIENCE<span className="neon-text">.</span>
            </h2>
            <div className="stack-list">
              {experiences.map((item) => (
                <article key={item.id} className="card info-card">
                  <div className="info-card-head">
                    <div>
                      <h3 className="pixel info-card-title">{item.title}</h3>
                      {item.organization && <p className="muted info-card-org">{item.organization}</p>}
                    </div>
                    <span className="eyebrow info-card-date">
                      {displayDate(item.start_date)} –{" "}
                      {item.is_current || item.current ? "Present" : displayDate(item.end_date)}
                    </span>
                  </div>
                  {item.description && <p className="card-copy pre-line">{item.description}</p>}
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      {skills && skills.length > 0 && (
        <section className="rule">
          <div className="wrap section-pad">
            <div className="eyebrow">{num()} / Capabilities</div>
            <h2 className="pixel section-title">
              SKILLS & TOOLS<span className="neon-text">.</span>
            </h2>
            <div className="skill-grid">
              {skills.map((skill) => (
                <article key={skill.id} className="card skill-card">
                  <h3 className="pixel skill-name">{skill.name}</h3>
                  {(skill.level || skill.proficiency_label) && (
                    <p className="card-copy">{skill.level || skill.proficiency_label}</p>
                  )}
                  {skill.description && <p className="card-copy">{skill.description}</p>}
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      <SiteFooter settings={settings} />
    </main>
  );
}
