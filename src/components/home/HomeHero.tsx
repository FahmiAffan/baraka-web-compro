import { hero, heroStats } from "../../content/home";

export default function HomeHero() {
  return (
    <section className="relative isolate overflow-hidden bg-[#b9bec7]">
      <img
        src="/images/home/hero.jpg"
        alt=""
        aria-hidden="true"
        className="absolute inset-0 -z-10 h-full w-full object-cover object-left md:object-center"
      />

      <div className="container-page grid gap-10 pb-16 pt-10 md:h-[704px] md:grid-cols-[560px_1fr] md:items-start md:gap-0 md:pb-0 md:pt-[41px]">
        <div className="md:pl-4">
          <h1 className="font-display text-[75px] font-bold leading-[64px] tracking-[0.002em] text-primary-element-100">
            {hero.title[0]}
            <br />
            <span className="font-serif text-[65px] font-normal italic text-[#6f7683]">
              {hero.title[1]}
            </span>
            <br />
            {hero.title[2]}
          </h1>

          <p className="mt-5 max-w-[512px] text-[17px] leading-[28px] text-[#555f6d]">
            {hero.intro}
          </p>

          <a
            href={hero.cta.href}
            className="mt-[18px] inline-flex items-center gap-[11px] text-[17px] font-semibold text-primary-element-100"
          >
            <span className="grid size-[56px] shrink-0 place-items-center rounded-full bg-primary-element-120 text-white">
              <svg
                viewBox="0 0 24 24"
                aria-hidden="true"
                className="size-5"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M5 12h14" />
                <path d="m13 6 6 6-6 6" />
              </svg>
            </span>
            {hero.cta.label}
          </a>
        </div>

        <div className="grid w-full max-w-[400px] grid-cols-2 gap-x-[22px] gap-y-[15px] md:ml-auto md:mr-[9px] md:shrink-0">
          {heroStats.map((stat) => (
            <div
              key={stat.value}
              className="relative h-[128px] rounded-[4px] bg-[#9aa1aa]/95 backdrop-blur-[2px] px-[26px] pt-[17px]"
            >
              <p className="text-[42px] font-bold leading-[42px] text-primary-element-100">
                {stat.value}
              </p>
              <p className="absolute bottom-[22px] left-[26px] whitespace-pre-line text-[12px] font-bold uppercase leading-[19px] tracking-[0.05em] text-white">
                {stat.label}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
