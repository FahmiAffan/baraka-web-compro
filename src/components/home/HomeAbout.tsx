import SectionLabel from "./SectionLabel";
import { about, aboutPoints } from "../../content/home";

function Chevron() {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className="size-5 shrink-0 text-white/70 transition-transform group-open:rotate-180"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="m6 9 6 6 6-6" />
    </svg>
  );
}

export default function HomeAbout() {
  return (
    <section id="about" className="bg-primary-element-120 pb-[76px] pt-[64px]">
      <div className="container-page grid items-start gap-14 md:grid-cols-[564px_564px] md:justify-between">
        <div>
          <SectionLabel>About Us</SectionLabel>

          <h2 className="mt-[33px] font-heading text-[40px] font-bold leading-[50px] tracking-[-0.014em] text-white">
            {about.title[0]}
            <br />
            {about.title[1]}
          </h2>

          <p className="mt-4 max-w-[552px] text-[17px] leading-[28px] text-[#94a3b8]">
            {about.intro}
          </p>

          <div className="mt-[15px] max-w-[480px] border-t border-white/15">
            {aboutPoints.map((point) => (
              <details key={point.title} className="group border-b border-white/15 last:border-b-0">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-[10px] text-[18px] leading-[27px] font-semibold text-white [&::-webkit-details-marker]:hidden">
                  {point.title}
                  <Chevron />
                </summary>
                <p className="pb-3 text-[15px] leading-[24px] text-[#94a3b8]">
                  {point.body}
                </p>
              </details>
            ))}
          </div>

          <div className="mt-[31px] flex items-center gap-[17px]">
            <svg
              viewBox="0 0 24 24"
              aria-hidden="true"
              className="size-11 shrink-0 text-[#22c55e]"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
            >
              <circle cx="12" cy="12" r="10" />
              <path d="m7.5 12.5 3 3 6-6.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <div>
              <p className="text-[20px] font-bold uppercase leading-[24px] text-white">
                {about.certification.title}
              </p>
              <p className="text-[19px] leading-[22px] text-[#94a3b8]">
                {about.certification.subtitle}
              </p>
            </div>
          </div>
        </div>

        <img
          src={about.image}
          alt={about.imageAlt}
          loading="lazy"
          className="h-[240px] w-full object-cover md:mt-[135px] md:mr-[6px] md:h-[320px] md:w-[566px]"
        />
      </div>
    </section>
  );
}
