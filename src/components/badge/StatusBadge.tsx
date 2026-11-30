import type { ProjectStatus } from "../../content/projects";

const styles: Record<ProjectStatus, { wrapper: string; label: string }> = {
  finished: {
    wrapper: "bg-status-finished",
    label: "text-status-finished-text",
  },
  ongoing: {
    wrapper: "bg-status-ongoing",
    label: "text-status-ongoing-text",
  },
};

const text: Record<ProjectStatus, string> = {
  finished: "Finished",
  ongoing: "Ongoing",
};

export default function StatusBadge({ status }: { status: ProjectStatus }) {
  const token = styles[status];

  return (
    <span
      className={`inline-flex items-center rounded-full px-3 py-1 ${token.wrapper}`}
    >
      <span className={`text-caption font-medium ${token.label}`}>
        {text[status]}
      </span>
    </span>
  );
}
