import TeamCard from "../../components/card/TeamCard";
import { teamMembers } from "../../content/teams";

export default function OurTeams() {
  return (
    <>
      <section className="bg-primary-element-110">
        <div className="mx-auto max-w-[1320px] px-5 py-14">
          <p className="text-caption uppercase tracking-[0.2em] text-secondary-element-40">
            Our Teams
          </p>
          <h1 className="mt-2 font-display text-display uppercase text-primary-element-0">
            Our Teams
          </h1>
          <p className="mt-4 max-w-2xl text-body text-primary-element-30">
            Tim yang menangani desain, gambar kerja, pelaksanaan, dan
            visualisasi setiap project.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-[1320px] px-5 py-section">
        <h2 className="text-heading-2 text-primary-element-utama">
          {teamMembers.length} Anggota
        </h2>

        {teamMembers.length > 0 ? (
          <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {teamMembers.map((member) => (
              <TeamCard key={member.name} member={member} />
            ))}
          </div>
        ) : (
          <p className="mt-10 text-body text-primary-element-60">
            Belum ada anggota tim yang ditambahkan.
          </p>
        )}
      </section>
    </>
  );
}
