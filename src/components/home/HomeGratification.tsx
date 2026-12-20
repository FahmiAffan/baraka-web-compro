import SectionLabel from "./SectionLabel";
import { gratification } from "../../content/home";

export default function HomeGratification() {
  return (
    <section
      id="credentials"
      className="bg-[linear-gradient(135deg,var(--color-red-darker)_0%,var(--color-violet-darker)_50%,var(--color-red-dark)_100%)] pb-10 pt-12 md:pb-[47px] md:pt-[58px]"
    >
      <div className="container-page grid items-start gap-10 lg:grid-cols-[minmax(0,561px)_1fr] lg:gap-0">
        <div>
          <SectionLabel>{gratification.label}</SectionLabel>

          <h2 className="mt-8 font-heading text-[28px] font-bold leading-[34px] tracking-[-0.014em] text-white sm:text-[34px] sm:leading-[42px] md:text-[40px] md:leading-[50px] lg:mt-[80px]">
            {gratification.title[0]}
            <br className="hidden sm:block" />{" "}
            {gratification.title[1]}
          </h2>

          <p className="mt-4 max-w-[380px] text-[15px] leading-[26px] text-primary-element-40 sm:text-[17px] sm:leading-[28px]">
            {gratification.intro}
          </p>

          <p className="mt-[21px] inline-flex max-w-full items-center gap-3 rounded-[6px] bg-orange-light px-4 py-2 text-[15px] leading-[24px] text-red-dark sm:text-[17px] sm:leading-[28px]">
            <svg
              viewBox="0 0 24 24"
              aria-hidden="true"
              className="size-5 shrink-0 text-orange-normal"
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

        <div className="mt-4 w-full max-w-[639px] bg-[linear-gradient(140deg,var(--color-violet-darker)_0%,var(--color-violet-dark)_100%)] px-5 py-8 sm:px-[33px] sm:pb-[35px] sm:pt-[54px] lg:justify-self-end">
          <p className="text-[16px] uppercase leading-[20px] tracking-[0.02em] text-primary-element-40">
            {gratification.policy.label}
          </p>
          <p className="mt-4 text-[18px] font-bold leading-[24px] text-white">
            {gratification.policy.title}
          </p>

          <ol className="mt-8 pr-2 sm:mt-[49px] sm:pr-[24px]">
            {gratification.policy.items.map((item, index) => (
              <li key={item} className="flex items-center gap-[6px]">
                <span className="grid size-10 shrink-0 place-items-center rounded-full border border-white/35 text-[16px] text-white sm:size-[50px] sm:text-[19px]">
                  {index + 1}
                </span>
                <div className="flex min-h-[56px] flex-1 items-center border-b border-white/10 py-2 pl-[9px] sm:h-[62px] sm:py-0">
                  <p className="text-[15px] leading-[24px] text-white/90 sm:text-[17px] sm:leading-[28px]">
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
