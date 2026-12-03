import SectionLabel from "./SectionLabel";
import { gratification } from "../../content/home";

export default function HomeGratification() {
  return (
    <section
      id="credentials"
      className="bg-[linear-gradient(135deg,#091321_0%,#0d1a2c_50%,#172d4d_100%)] pb-[47px] pt-[58px]"
    >
      <div className="container-page grid items-start gap-12 md:grid-cols-[561px_1fr] md:gap-0">
        <div>
          <SectionLabel>{gratification.label}</SectionLabel>

          <h2 className="mt-[80px] font-heading text-[40px] font-bold leading-[50px] tracking-[-0.014em] text-white">
            {gratification.title[0]}
            <br />
            {gratification.title[1]}
          </h2>

          <p className="mt-4 max-w-[380px] text-[17px] leading-[28px] text-[#94a3b8]">
            {gratification.intro}
          </p>

          <p className="mt-[21px] inline-flex items-center gap-3 rounded-[6px] bg-[#ffede3] px-4 py-2 text-[17px] leading-[28px] text-[#7d0c02]">
            <svg
              viewBox="0 0 24 24"
              aria-hidden="true"
              className="size-5 shrink-0 text-secondary-element-utama"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <rect x="2.5" y="6.5" width="19" height="11" rx="1.5" />
              <circle cx="12" cy="12" r="2.5" />
              <path d="M4 20 20 4" />
            </svg>
            {gratification.badge}
          </p>
        </div>

        <div className="mt-4 max-w-[639px] bg-[linear-gradient(140deg,#232d3c_0%,#263954_100%)] px-[33px] pb-[35px] pt-[54px]">
          <p className="text-[16px] uppercase leading-[20px] tracking-[0.02em] text-[#9aa4b4]">
            {gratification.policy.label}
          </p>
          <p className="mt-4 text-[18px] font-bold leading-[24px] text-white">
            {gratification.policy.title}
          </p>

          <ol className="mt-[49px] pr-[24px]">
            {gratification.policy.items.map((item, index) => (
              <li key={item} className="flex items-center gap-[6px]">
                <span className="grid size-[50px] shrink-0 place-items-center rounded-full border border-white/35 text-[19px] text-white">
                  {index + 1}
                </span>
                <div className="flex h-[62px] flex-1 items-center border-b border-white/10 pl-[9px]">
                  <p className="text-[17px] leading-[28px] text-white/90">
                    {item}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
