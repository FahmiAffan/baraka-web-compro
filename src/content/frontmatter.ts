/**
 * Parser frontmatter sederhana (key: value satu baris) untuk file markdown yang
 * ditulis Decap/Sveltia CMS. Dipakai bersama oleh projects.ts dan teams.ts.
 */

export type Frontmatter = Record<string, string>;

export function readFrontmatter(raw: string): Frontmatter {
  const match = /^---\r?\n([\s\S]*?)\r?\n---/.exec(raw.replace(/^\uFEFF/, ""));
  if (!match) return {};

  return match[1].split(/\r?\n/).reduce<Frontmatter>((data, line) => {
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

/** Baca semua file markdown di sebuah folder content, diurutkan berdasarkan nama file. */
export function readMarkdownFolder(
  files: Record<string, string>
): Frontmatter[] {
  return Object.keys(files)
    .sort()
    .map((path) => readFrontmatter(files[path]));
}
