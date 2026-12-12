import { readMarkdownFolder } from "./frontmatter";

export type ProjectStatus = "finished" | "ongoing";

export type Project = {
  id: number;
  title: string;
  subtitle?: string;
  location: string;
  year: string;
  status: ProjectStatus;
  image: string;
};

/** Gambar pengganti selama foto asli proyek belum diunggah lewat CMS. */
const IMAGE_FALLBACK = "/images/project-photo.png";

/**
 * Proyek dibaca dari src/content/our_projects/*.md, folder yang dipakai Sveltia
 * CMS (lihat public/admin/config.yml). Proyek baru dari admin langsung muncul
 * di halaman setelah build ulang.
 */
const files = import.meta.glob("./our_projects/*.md", {
  eager: true,
  query: "?raw",
  import: "default",
}) as Record<string, string>;

function toStatus(value: string | undefined): ProjectStatus {
  const status = (value ?? "").toLowerCase();
  if (status.startsWith("ongoing") || status.includes("progress")) {
    return "ongoing";
  }
  return "finished";
}

export const projects: Project[] = readMarkdownFolder(files)
  .filter((data) => Boolean(data.title))
  .map((data, index) => ({
    id: index + 1,
    title: data.title,
    subtitle: data.subtitle || undefined,
    location: data.location ?? "",
    year: data.year ?? "",
    status: toStatus(data.status),
    image: data.image || IMAGE_FALLBACK,
  }));
