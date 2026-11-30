import { useMemo, useState } from "react";
import ProjectCard from "../../components/card/ProjectCard";
import SearchField from "../../components/input/search-field";
import Pagination from "../../components/pagination/Pagination";
import { projects } from "../../content/projects";

const PER_PAGE = 6;

function Hero() {
  const items = Array.from({ length: 4 }, (_, index) => index);

  return (
    <section className="relative isolate overflow-hidden bg-primary-element-100">
      <img
        src="/images/hero-project.png"
        alt=""
        aria-hidden="true"
        className="absolute inset-0 -z-20 h-full w-full object-cover"
      />
      <div className="absolute inset-0 -z-10 bg-primary-element-110/75" />

      <div className="flex min-h-50 items-center overflow-hidden md:min-h-70">
        <div className="animate-marquee flex w-max items-center">
          {[0, 1].map((group) => (
            <div
              key={group}
              aria-hidden={group > 0}
              className="flex items-center gap-10 pr-10"
            >
              {items.map((item) => (
                <span key={item} className="flex items-center gap-10">
                  <span className="whitespace-nowrap text-display font-display uppercase text-primary-element-0">
                    Our Project
                  </span>
                  <span className="h-1 w-10 shrink-0 rounded-full bg-primary-element-0/70" />
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export default function OurProject() {
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);

  const filtered = useMemo(() => {
    const keyword = query.trim().toLowerCase();
    if (!keyword) return projects;

    return projects.filter((project) =>
      [project.title, project.location, project.subtitle ?? ""]
        .join(" ")
        .toLowerCase()
        .includes(keyword)
    );
  }, [query]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PER_PAGE));
  const currentPage = Math.min(page, totalPages);
  const visible = filtered.slice(
    (currentPage - 1) * PER_PAGE,
    currentPage * PER_PAGE
  );

  return (
    <>
      <Hero />

      <section className="mx-auto max-w-[1320px] px-5 py-section">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <h1 className="text-heading-2 text-primary-element-utama">
            {filtered.length} Projects
          </h1>

          <SearchField
            value={query}
            onChange={(value) => {
              setQuery(value);
              setPage(1);
            }}
            placeholder="Search City, province, company, etc"
            className="w-full md:max-w-105"
          />
        </div>

        {visible.length > 0 ? (
          <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {visible.map((project) => (
              <ProjectCard key={project.id} project={project} />
            ))}
          </div>
        ) : (
          <p className="mt-10 text-center text-body text-primary-element-60">
            Tidak ada project yang cocok dengan “{query}”.
          </p>
        )}

        <Pagination
          page={currentPage}
          totalPages={totalPages}
          onChange={setPage}
        />
      </section>
    </>
  );
}
