import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { PortfolioProject } from "@/lib/data";
import { slugify } from "@/lib/site";
import { CoverImage } from "./cover-image";

export function ProjectCard({
  project,
  label,
  headingLevel = "h3",
  priority = false,
}: {
  project: PortfolioProject;
  label: string;
  headingLevel?: "h2" | "h3";
  priority?: boolean;
}) {
  const Heading = headingLevel;
  return (
    <Link className="card project-card" href={`/projects/${slugify(project.slug)}`}>
      <div className="project-card-media">
        {project.cover_image ? (
          <CoverImage
            src={project.cover_image}
            alt={`Screenshot of the ${project.title} project`}
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 380px"
            priority={priority}
          />
        ) : (
          <span aria-hidden="true" className="pixel neon-text project-card-placeholder">
            O/
          </span>
        )}
      </div>
      <div className="eyebrow">{label}</div>
      <Heading className="pixel card-title">{project.title}</Heading>
      <p className="card-copy">{project.summary}</p>
      <span className="eyebrow card-action">
        View project <ArrowUpRight size={13} strokeWidth={1.8} />
      </span>
    </Link>
  );
}
