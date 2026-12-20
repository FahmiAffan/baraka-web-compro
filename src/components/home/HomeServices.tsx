import SectionLabel from "./SectionLabel";
import { services, servicesIntro } from "../../content/home";

export default function HomeServices() {
  return (
    <section id="services" className="bg-white pb-14 pt-12 md:pb-[91px] md:pt-[64px]">
      <div className="container-page">
        <SectionLabel>Our Services</SectionLabel>

        <p className="mt-4 max-w-[1204px] text-[15px] leading-[26px] text-primary-element-70 sm:text-[17px] sm:leading-[28px]">
          {servicesIntro}
        </p>

        <div className="mt-8 grid grid-cols-2 gap-3 sm:gap-5 md:mt-[63px] lg:grid-cols-4">
          {services.map((service) => (
            <article
              key={service.title}
              tabIndex={0}
              className="group relative aspect-[290/489] overflow-hidden rounded-[10px] bg-primary-element-20 transition-shadow duration-300 ease-out hover:shadow-[0_18px_40px_-18px_rgba(54,1,11,0.45)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-darker/40 focus-visible:ring-offset-2"
            >
              <img
                src={service.image}
                alt={service.title}
                loading="lazy"
                className="absolute inset-0 h-full w-full object-cover transition-[transform,filter] duration-500 ease-out group-hover:scale-[1.03] group-hover:blur-[2px] group-focus-visible:scale-[1.03] group-focus-visible:blur-[2px]"
              />
              {/* Scrim gelap netral saat hover/focus, mengikuti card-hover.png. */}
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-black/45 opacity-0 transition-opacity duration-300 ease-out group-hover:opacity-100 group-focus-visible:opacity-100"
              />
              {/* State hover: judul lalu deskripsi di kiri atas (card-hover.png). */}
              <div className="pointer-events-none absolute inset-0 pl-[11.5%] pr-[6%] pt-[22.4%] opacity-0 transition-opacity duration-300 ease-out group-hover:opacity-100 group-focus-visible:opacity-100">
                <h3 className="font-heading text-[16px] font-bold leading-[20px] text-white sm:text-[18px] sm:leading-[22px] md:text-[20px] md:leading-[24px] lg:text-[20px] lg:leading-[24px] xl:text-[25px] xl:leading-[30px]">
                  {service.title}
                </h3>
                <p className="mt-2 text-[11px] leading-[17px] text-white/90 sm:text-[13px] sm:leading-[20px] md:text-[17px] md:leading-[26px] lg:text-[17px] lg:leading-[26px] xl:mt-6 xl:text-[22px] xl:leading-[36px]">
                  {service.description}
                </p>
              </div>
              {/* State default: bar kaca gelap di bawah dengan judul (card-default.png). */}
              <div className="absolute inset-x-0 bottom-0 flex h-[18.4%] items-center bg-red-darker/55 pl-[11.5%] pr-[6%] backdrop-blur-md transition-opacity duration-300 ease-out group-hover:opacity-0 group-focus-visible:opacity-0">
                <h3 className="font-heading text-[15px] font-bold leading-[19px] text-white sm:text-[20px] sm:leading-[24px] md:text-[22px] md:leading-[26px] lg:text-[20px] lg:leading-[24px] xl:text-[25px] xl:leading-[30px]">
                  {service.title}
                </h3>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
