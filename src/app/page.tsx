import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { ProjectCard } from "@/components/project-card";
import { SectionIcon } from "@/components/section-icon";
import { SiteFooter, SiteHeader } from "@/components/site-chrome";
import { getProjects, getSectionTitles } from "@/lib/data";
import { displayDate, getSiteSettings } from "@/lib/site";
import { createClient } from "@/lib/supabase/server";

const DESCRIPTION =
  "Explore Olagunju Oluwaseyi's practical cybersecurity projects, IT systems work, cloud learning and web development portfolio.";
const SOCIAL_TITLE = "Olagunju Oluwaseyi | Cybersecurity & IT Portfolio";

export const metadata: Metadata = {
  title: "Cybersecurity & IT Portfolio",
  description: DESCRIPTION,
  alternates: { canonical: "/" },
  openGraph: { type: "website", title: SOCIAL_TITLE, description: DESCRIPTION, url: "/" },
  twitter: { card: "summary_large_image", title: SOCIAL_TITLE, description: DESCRIPTION },
};

const DEFAULT_INTRO =
  "I'm Olagunju Oluwaseyi — a technology-focused builder working across cybersecurity, IT systems, cloud and web development. I enjoy turning complex ideas into practical, clear solutions.";

export default async function Home() {
  const supabase = await createClient();
  const [settings, projects, titles, { data: paths }, { data: experiences }, { data: skills }, { data: certificates }] =
    await Promise.all([
      getSiteSettings(),
      getProjects(),
      getSectionTitles(),
      supabase
        .from("portfolio_sections")
        .select("title,slug,description,sort_order,icon_name")
        .eq("visible", true)
        .order("sort_order", { ascending: true }),
      supabase
        .from("experiences")
        .select("id,title,organization,category,description,start_date,end_date,is_current,current")
        .order("start_date", { ascending: false }),
      supabase
        .from("skills")
        .select("id,name,category,level,proficiency_label,description,sort_order")
        .eq("visible", true)
        .order("sort_order", { ascending: true }),
      supabase
        .from("certificates")
        .select("id,name,issuer,issue_date,credential_url,description,sort_order")
        .eq("visible", true)
        .order("issue_date", { ascending: false }),
    ]);

  const label = (slug: string) => titles[slug] ?? slug;
  // Section numbers follow what is actually shown, so hidden sections don't leave gaps.
  let n = 0;
  const num = () => String(++n).padStart(2, "0");

  return (
    <main>
      <SiteHeader onHome name={settings.display_name} />

      <section className="wrap hero">
        <div className="hero-copy-col reveal">
          <div className="eyebrow hero-kicker">Independent professional portfolio / {settings.location}</div>
          <h1 className="pixel hero-title">
            <span className="hero-line">Building</span> <span className="hero-line neon-text">secure systems.</span>{" "}
            <span className="hero-line">Solving real problems.</span>
          </h1>
          <p className="muted hero-copy">{settings.bio || DEFAULT_INTRO}</p>
          <div className="hero-actions">
            <a className="button button-primary" href="#work">
              Explore selected work <ArrowUpRight size={14} />
            </a>
            <a className="button" href="#contact">
              Get in touch <ArrowUpRight size={14} />
            </a>
          </div>
        </div>
        <div className="hero-art reveal reveal-delay-2" aria-hidden="true">
          <div className="hero-orbit" />
          <div className="pixel hero-symbol">O/</div>
          <div className="hero-caption">
            <span className="eyebrow">Systems / Security / Innovation</span>
            <span className="eyebrow">LAG · NG</span>
          </div>
        </div>
      </section>

      {paths && paths.length > 0 && (
        <section id="disciplines" className="rule">
          <div className="wrap section-pad">
            <div className="eyebrow section-kicker">{num()} / Areas of practice</div>
            <div className="discipline-grid">
              {paths.map((p, i) => (
                <Link key={p.slug} href={`/work/${p.slug}`} className="card discipline-card">
                  <div className="discipline-card-top">
                    <SectionIcon name={p.icon_name} size={26} strokeWidth={1.5} />
                    <span className="eyebrow">
                      {String(i + 1).padStart(2, "0")} / {String(paths.length).padStart(2, "0")}
                    </span>
                  </div>
                  <h2 className="pixel card-title">{p.title}</h2>
                  <p className="card-copy">{p.description}</p>
                  <div className="eyebrow card-action">
                    Explore area <ArrowUpRight size={13} strokeWidth={1.8} />
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      <section id="work" className="rule">
        <div className="wrap section-pad">
          <div className="section-heading">
            <div>
              <div className="eyebrow">{num()} / Selected projects</div>
              <h2 className="pixel section-title">
                RECENT WORK<span className="neon-text">.</span>
              </h2>
            </div>
            <span className="muted section-count">{projects.length} published</span>
          </div>
          {projects.length === 0 ? (
            <p className="muted empty-note">Projects will appear here as they are published.</p>
          ) : (
            <div className="project-grid">
              {projects.slice(0, 6).map((p, i) => (
                <ProjectCard key={p.id} project={p} label={label(p.category)} priority={i < 2} />
              ))}
            </div>
          )}
        </div>
      </section>

      {experiences && experiences.length > 0 && (
        <section id="experience" className="rule">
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
                  <p className="eyebrow info-card-tag">{label(item.category)}</p>
                  {item.description && <p className="card-copy pre-line">{item.description}</p>}
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      {skills && skills.length > 0 && (
        <section id="skills" className="rule">
          <div className="wrap section-pad">
            <div className="eyebrow">{num()} / Capabilities</div>
            <h2 className="pixel section-title">
              SKILLS & TOOLS<span className="neon-text">.</span>
            </h2>
            <div className="skill-grid">
              {skills.map((skill) => (
                <article key={skill.id} className="card skill-card">
                  <h3 className="pixel skill-name">{skill.name}</h3>
                  <p className="eyebrow skill-area">{label(skill.category)}</p>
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

      {certificates && certificates.length > 0 && (
        <section id="certifications" className="rule">
          <div className="wrap section-pad">
            <div className="eyebrow">{num()} / Learning & credentials</div>
            <h2 className="pixel section-title">
              CERTIFICATIONS<span className="neon-text">.</span>
            </h2>
            <div className="cert-grid">
              {certificates.map((c) => (
                <article key={c.id} className="card info-card">
                  <h3 className="pixel info-card-title">{c.name}</h3>
                  <p className="muted info-card-org">{c.issuer}</p>
                  <p className="eyebrow">{c.issue_date ? `Issued ${displayDate(c.issue_date)}` : "Certificate"}</p>
                  {c.description && <p className="card-copy">{c.description}</p>}
                  {c.credential_url && (
                    <a className="button" href={c.credential_url} target="_blank" rel="noreferrer">
                      View credential <ArrowUpRight size={13} />
                    </a>
                  )}
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      <section id="about" className="rule">
        <div className="wrap about-grid">
          <div>
            <div className="eyebrow">{num()} / About</div>
            <h2 className="pixel about-title">
              CURIOUS BY
              <br />
              <span className="neon-text">DESIGN.</span>
            </h2>
          </div>
          <div>
            <p className="about-copy">
              I focus on building useful technology, understanding how systems work and solving practical problems. My
              work spans cybersecurity, software and web development, IT systems and cloud learning. I document
              projects, practical labs and the process behind each result — with clear distinctions between professional
              experience, personal projects and training.
            </p>
            <p className="muted about-aside">
              I also bring a creative approach to technical work: clear visual communication, thoughtful presentation
              and the ability to make complex ideas easier to understand.
            </p>
          </div>
        </div>
      </section>

      <SiteFooter settings={settings} id="contact" />
    </main>
  );
}
