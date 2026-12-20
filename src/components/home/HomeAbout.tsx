import { useState } from "react";
import SectionLabel from "./SectionLabel";
import { about, aboutPoints, type AboutPoint } from "../../content/home";

function Chevron({ open }: { open: boolean }) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className={`size-5 shrink-0 text-white/70 transition-transform duration-300 ease-out ${
        open ? "rotate-180" : ""
      }`}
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

/** Item collapsible dengan tinggi panel dianimasikan (grid-rows 0fr -> 1fr). */
function PointItem({
  point,
  index,
  open,
  onToggle,
}: {
  point: AboutPoint;
  index: number;
  open: boolean;
  onToggle: () => void;
}) {
  const panelId = `about-point-panel-${index}`;

  return (
    <div className="border-b border-white/15 last:border-b-0">
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={open}
        aria-controls={panelId}
        className="flex w-full cursor-pointer items-center justify-between gap-6 py-[10px] text-left text-[18px] leading-[27px] font-semibold text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40"
      >
        {point.title}
        <Chevron open={open} />
      </button>
      <div
        id={panelId}
        aria-hidden={!open}
        className={`grid transition-all duration-300 ease-out ${
          open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
        }`}
      >
        <div className="overflow-hidden">
          <p className="pb-3 text-[15px] leading-[24px] text-primary-element-40">
            {point.body}
          </p>
        </div>
      </div>
    </div>
  );
}

export default function HomeAbout() {
  const [openPoints, setOpenPoints] = useState<string[]>([]);

  const togglePoint = (title: string) => {
    setOpenPoints((prev) =>
      prev.includes(title) ? prev.filter((item) => item !== title) : [...prev, title]
    );
  };

  return (
    <section id="about" className="bg-red-darker pb-12 pt-12 md:pb-[76px] md:pt-[64px]">
      <div className="container-page grid items-start gap-10 lg:grid-cols-2 lg:justify-between lg:gap-14">
        <div>
          <SectionLabel>About Us</SectionLabel>

          <h2 className="mt-6 font-heading text-[28px] font-bold leading-[34px] tracking-[-0.014em] text-white sm:text-[34px] sm:leading-[42px] md:mt-[33px] md:text-[40px] md:leading-[50px]">
            {about.title[0]}
            <br className="hidden sm:block" />{" "}
            {about.title[1]}
          </h2>

          <p className="mt-4 max-w-[552px] text-[15px] leading-[26px] text-primary-element-40 sm:text-[17px] sm:leading-[28px]">
            {about.intro}
          </p>

          <div className="mt-[15px] w-full max-w-[480px] border-t border-white/15">
            {aboutPoints.map((point, index) => (
              <PointItem
                key={point.title}
                point={point}
                index={index}
                open={openPoints.includes(point.title)}
                onToggle={() => togglePoint(point.title)}
              />
            ))}
          </div>

          <div className="mt-[31px] flex items-center gap-[17px]">
            <svg
              viewBox="0 0 24 24"
              aria-hidden="true"
              className="size-11 shrink-0 text-orange-normal"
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
              <p className="text-[19px] leading-[22px] text-primary-element-40">
                {about.certification.subtitle}
              </p>
            </div>
          </div>
        </div>

        <img
          src={about.image}
          alt={about.imageAlt}
          loading="lazy"
          className="h-[240px] w-full object-cover sm:h-[320px] lg:mt-[135px] lg:w-[566px] lg:max-w-full"
        />
      </div>
    </section>
  );
}
