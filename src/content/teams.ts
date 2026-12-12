import { readMarkdownFolder } from "./frontmatter";

export type TeamMember = {
  name: string;
  position: string;
  image: string;
};

/**
 * Anggota tim dibaca dari src/content/our_teams/*.md, folder yang sama
 * yang dipakai Sveltia CMS (lihat public/admin/config.yml), jadi anggota
 * baru yang ditambahkan lewat admin langsung muncul di halaman.
 */
const files = import.meta.glob("./our_teams/*.md", {
  eager: true,
  query: "?raw",
  import: "default",
}) as Record<string, string>;

export const teamMembers: TeamMember[] = readMarkdownFolder(files)
  .filter((data) => Boolean(data.name))
  .map((data) => ({
    name: data.name,
    position: data.position ?? "",
    image: data.image ?? "",
  }));
