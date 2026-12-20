import SectionLabel from "./SectionLabel";
import TeamCard from "../card/TeamCard";
import { teamMembers } from "../../content/teams";

/** Section "Our Teams" di Home, menjadi target anchor /#teams dari navbar. */
export default function HomeTeams() {
  return (
    <section id="teams" className="bg-white pb-16 pt-2 md:pb-[108px]">
      <div className="container-page">
        <SectionLabel>Our Teams</SectionLabel>

        <p className="mt-4 max-w-[720px] text-[15px] leading-[26px] text-primary-element-70 sm:text-[17px] sm:leading-[28px]">
          Tim yang menangani desain, gambar kerja, pelaksanaan, dan visualisasi
          setiap project.
        </p>

        {teamMembers.length > 0 ? (
          <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {teamMembers.map((member) => (
              <TeamCard key={member.name} member={member} />
            ))}
          </div>
        ) : (
          <p className="mt-10 text-[15px] text-primary-element-60">
            Belum ada anggota tim yang ditambahkan.
          </p>
        )}
      </div>
    </section>
  );
}
