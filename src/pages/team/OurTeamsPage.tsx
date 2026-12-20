import { useState } from "react";
import SectionLabel from "../../components/home/SectionLabel";
import SearchField from "../../components/input/search-field";
import Pagination from "../../components/pagination/Pagination";
import TeamCard from "../../components/card/TeamCard";
import { teamMembers } from "../../content/teams";

const PAGE_SIZE = 9;

export default function OurTeamsPage() {
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);

  const keyword = query.trim().toLowerCase();
  const filtered = keyword
    ? teamMembers.filter((member) =>
        [member.name, member.position].some((field) =>
          field.toLowerCase().includes(keyword)
        )
      )
    : teamMembers;

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const visible = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const handleSearch = (value: string) => {
    setQuery(value);
    setPage(1);
  };

  return (
    <section className="bg-primary-element-0 pb-16 pt-14 md:pb-24 md:pt-20">
      <div className="container-page">
        <SectionLabel>Our Teams</SectionLabel>

        <p className="mt-4 max-w-[720px] text-[15px] leading-[26px] text-primary-element-70 sm:text-[17px] sm:leading-[28px]">
          Tim yang menangani desain, gambar kerja, pelaksanaan, dan visualisasi
          setiap project.
        </p>

        <div className="mt-8 max-w-md">
          <SearchField
            value={query}
            onChange={handleSearch}
            placeholder="Cari nama atau posisi"
          />
        </div>

        {visible.length > 0 ? (
          <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {visible.map((member) => (
              <TeamCard key={member.name} member={member} />
            ))}
          </div>
        ) : (
          <p className="mt-10 text-[15px] text-primary-element-60">
            {teamMembers.length > 0
              ? "Anggota tim tidak ditemukan."
              : "Belum ada anggota tim yang ditambahkan."}
          </p>
        )}

        <Pagination page={page} totalPages={totalPages} onChange={setPage} />
      </div>
    </section>
  );
}
