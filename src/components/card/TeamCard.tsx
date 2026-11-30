import type { TeamMember } from "../../content/teams";

function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

export default function TeamCard({ member }: { member: TeamMember }) {
  return (
    <article className="overflow-hidden rounded-md border border-primary-element-20 bg-primary-element-0 shadow-[0_1px_2px_rgba(31,41,55,0.06)] transition-shadow hover:shadow-[0_6px_18px_rgba(31,41,55,0.12)]">
      {member.image ? (
        <img
          src={member.image}
          alt={member.name}
          loading="lazy"
          className="h-60 w-full bg-primary-element-10 object-cover object-top"
        />
      ) : (
        <div className="grid h-60 w-full place-items-center bg-primary-element-10">
          <span className="font-display text-heading-1 text-primary-element-60">
            {initials(member.name)}
          </span>
        </div>
      )}

      <div className="flex flex-col gap-1 p-5">
        <h3 className="text-body-lg font-bold text-primary-element-100">
          {member.name}
        </h3>
        <p className="text-body-sm text-secondary-element-60">
          {member.position}
        </p>
      </div>
    </article>
  );
}
