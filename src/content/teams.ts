export type TeamMember = {
  name: string;
  position: string;
  image: string;
};

/**
 * Anggota tim dibaca dari src/content/our_teams/*.md, folder yang sama
 * yang dipakai Decap CMS (lihat public/admin/config.yml), jadi anggota
 * baru yang ditambahkan lewat admin langsung muncul di halaman.
 */
const files = import.meta.glob("./our_teams/*.md", {
  eager: true,
  query: "?raw",
  import: "default",
}) as Record<string, string>;

function readFrontmatter(raw: string): Record<string, string> {
  const match = /^---\r?\n([\s\S]*?)\r?\n---/.exec(raw.replace(/^\uFEFF/, ""));
  if (!match) return {};

  return match[1].split(/\r?\n/).reduce<Record<string, string>>((data, line) => {
    const separator = line.indexOf(":");
    if (separator === -1) return data;

    const key = line.slice(0, separator).trim();
    const value = line
      .slice(separator + 1)
      .replace(/^["']|["']$/g, "")
      .trim();

    if (key) data[key] = value;
    return data;
  }, {});
}

export const teamMembers: TeamMember[] = Object.keys(files)
  .sort()
  .map((path) => readFrontmatter(files[path]))
  .filter((data) => Boolean(data.name))
  .map((data) => ({
    name: data.name,
    position: data.position ?? "",
    image: data.image ?? "",
  }));
