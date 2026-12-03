import SectionLabel from "./SectionLabel";
import { services, servicesIntro } from "../../content/home";

export default function HomeServices() {
  return (
    <section id="services" className="bg-white pb-[91px] pt-[64px]">
      <div className="container-page">
        <SectionLabel>Our Services</SectionLabel>

        <p className="mt-4 max-w-[1204px] text-[17px] leading-[28px] text-[#44474c]">
          {servicesIntro}
        </p>

        <div className="mt-[63px] grid grid-cols-2 gap-5 lg:grid-cols-4">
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
              <h3 className="absolute inset-x-0 bottom-[31px] px-[34px] text-[26px] font-bold leading-[28px] text-white">
                {service.title}
              </h3>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
