import SectionLabel from "./SectionLabel";
import { services, servicesIntro } from "../../content/home";

export default function HomeServices() {
  return (
    <section id="services" className="bg-white pb-14 pt-12 md:pb-[91px] md:pt-[64px]">
      <div className="container-page">
        <SectionLabel>Our Services</SectionLabel>

        <p className="mt-4 max-w-[1204px] text-[15px] leading-[26px] text-[#44474c] sm:text-[17px] sm:leading-[28px]">
          {servicesIntro}
        </p>

        <div className="mt-8 grid grid-cols-2 gap-3 sm:gap-5 md:mt-[63px] lg:grid-cols-4">
          {services.map((service) => (
            <article
              key={service.title}
              className="relative aspect-[286/487] overflow-hidden rounded-[4px] bg-primary-element-90"
            >
              <img
                src={service.image}
                alt={service.title}
                loading="lazy"
                className="absolute inset-0 h-full w-full object-cover"
              />
              <div
                aria-hidden="true"
                className="absolute inset-x-0 bottom-0 h-[130px] bg-gradient-to-t from-black/75 via-black/35 to-transparent"
              />
              <h3 className="absolute inset-x-0 bottom-4 px-4 text-[17px] font-bold leading-[20px] text-white sm:bottom-[31px] sm:px-[34px] sm:text-[22px] sm:leading-[26px] lg:text-[26px] lg:leading-[28px]">
                {service.title}
              </h3>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
