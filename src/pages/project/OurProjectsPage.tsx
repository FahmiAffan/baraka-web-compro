import { useState } from "react";
import SectionLabel from "../../components/home/SectionLabel";
import SearchField from "../../components/input/search-field";
import Pagination from "../../components/pagination/Pagination";
import ProjectCard from "../../components/card/ProjectCard";
import { projects } from "../../content/projects";

const PAGE_SIZE = 12;

export default function OurProjectsPage() {
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);

  const keyword = query.trim().toLowerCase();
  const filtered = keyword
    ? projects.filter((project) =>
        [
          project.title,
          project.subtitle ?? "",
          project.location,
          project.year,
        ].some((field) => field.toLowerCase().includes(keyword))
      )
    : projects;

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const visible = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const handleSearch = (value: string) => {
    setQuery(value);
    setPage(1);
  };

  return (
    <section className="bg-primary-element-0 pb-16 pt-14 md:pb-24 md:pt-20">
      <div className="container-page">
        <SectionLabel>Our Projects</SectionLabel>

        <p className="mt-4 max-w-[720px] text-[15px] leading-[26px] text-primary-element-70 sm:text-[17px] sm:leading-[28px]">
          Explore our projects that highlight years of expertise in engineering,
          architecture, and construction consulting.
        </p>

        <div className="mt-8 max-w-md">
          <SearchField
            value={query}
            onChange={handleSearch}
            placeholder="Cari project, lokasi, atau tahun"
          />
        </div>

        {visible.length > 0 ? (
          <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {visible.map((project) => (
              <ProjectCard key={project.id} project={project} />
            ))}
          </div>
        ) : (
          <p className="mt-10 text-[15px] text-primary-element-60">
            {projects.length > 0
              ? "Project tidak ditemukan."
              : "Belum ada project yang ditambahkan."}
          </p>
        )}

        <Pagination page={page} totalPages={totalPages} onChange={setPage} />
      </div>
    </section>
  );
}
