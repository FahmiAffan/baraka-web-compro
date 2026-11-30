import StatusBadge from "../badge/StatusBadge";
import type { Project } from "../../content/projects";

export default function ProjectCard({ project }: { project: Project }) {
  return (
    <article className="flex flex-col overflow-hidden rounded-md border border-primary-element-20 bg-primary-element-0 shadow-[0_1px_2px_rgba(31,41,55,0.06)] transition-shadow hover:shadow-[0_6px_18px_rgba(31,41,55,0.12)]">
      <img
        src={project.image}
        alt={project.title}
        loading="lazy"
        className="h-40 w-full object-cover"
      />

      <div className="flex flex-1 flex-col gap-2 p-4">
        <div>
          <StatusBadge status={project.status} />
        </div>

        {project.subtitle && (
          <p className="text-caption text-primary-element-60">
            {project.subtitle}
          </p>
        )}

        <h3 className="line-clamp-2 min-h-10 text-body-lg font-bold text-primary-element-100">
          {project.title}
        </h3>

        <div className="mt-auto flex items-center justify-between pt-2">
          <span className="text-caption text-primary-element-60">
            {project.location} · {project.year}
          </span>

          <a
            href={`#project-${project.id}`}
            aria-label={`Lihat detail ${project.title}`}
            className="grid size-7 place-items-center rounded-sm bg-secondary-element-utama text-primary-element-0 transition-colors hover:bg-secondary-element-60"
          >
            <svg
              viewBox="0 0 24 24"
              aria-hidden="true"
              className="size-4"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M5 12h14" />
              <path d="m13 6 6 6-6 6" />
            </svg>
          </a>
        </div>
      </div>
    </article>
  );
}
