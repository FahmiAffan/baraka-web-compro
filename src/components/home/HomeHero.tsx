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

      <div className="container-page grid gap-10 pb-12 pt-10 lg:min-h-[704px] lg:grid-cols-[560px_1fr] lg:items-start lg:gap-0 lg:pb-0 lg:pt-[41px]">
        <div className="lg:pl-4">
          <h1 className="font-display text-[40px] font-bold leading-[38px] tracking-[0.002em] text-primary-element-100 sm:text-[56px] sm:leading-[52px] lg:text-[75px] lg:leading-[64px]">
            {hero.title[0]}
            <br />
            <span className="font-serif text-[34px] font-normal italic text-[#6f7683] sm:text-[48px] lg:text-[65px]">
              {hero.title[1]}
            </span>
            <br />
            {hero.title[2]}
          </h1>

          <p className="mt-5 max-w-[512px] text-[15px] leading-[26px] text-[#555f6d] sm:text-[17px] sm:leading-[28px]">
            {hero.intro}
          </p>

          <a
            href={hero.cta.href}
            className="group relative mt-[18px] inline-flex items-center gap-[11px] overflow-hidden rounded-full py-1.5 pr-6 text-[17px] font-semibold text-primary-element-100 transition-colors duration-300 hover:text-white focus-visible:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-element-120/60 focus-visible:ring-offset-2"
          >
            {/* Latar gelap mulai dari lingkaran ikon lalu melebar (slide x) memenuhi seluruh tombol. */}
            <span
              aria-hidden="true"
              className="absolute inset-y-0 left-0 w-[56px] rounded-full bg-primary-element-120 transition-[width] duration-500 ease-out group-hover:w-full group-focus-visible:w-full"
            />
            <span className="relative z-10 grid size-[56px] shrink-0 place-items-center rounded-full text-white transition-transform duration-500 ease-out group-hover:translate-x-1 group-focus-visible:translate-x-1">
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
            <span className="relative z-10">{hero.cta.label}</span>
          </a>
        </div>

        <div className="grid w-full max-w-[400px] grid-cols-3 gap-2 sm:grid-cols-2 sm:gap-x-[22px] sm:gap-y-[15px] lg:ml-auto lg:mr-[9px] lg:shrink-0">
          {heroStats.map((stat) => (
            <div
              key={stat.value}
              className="relative h-[104px] rounded-[4px] bg-[#9aa1aa]/95 px-3 pt-3 backdrop-blur-[2px] sm:h-[128px] sm:px-[26px] sm:pt-[17px]"
            >
              <p className="text-[26px] font-bold leading-none text-primary-element-100 sm:text-[42px] sm:leading-[42px]">
                {stat.value}
              </p>
              <p className="absolute bottom-3 left-3 whitespace-pre-line text-[9px] font-bold uppercase leading-[12px] tracking-[0.03em] text-white sm:bottom-[22px] sm:left-[26px] sm:text-[12px] sm:leading-[19px] sm:tracking-[0.05em]">
                {stat.label}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
