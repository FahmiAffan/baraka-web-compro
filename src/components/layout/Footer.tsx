import { Link } from "react-router-dom";

const services = [
  "Arsitektur",
  "Interior Design",
  "Construction and Renovation",
  "3D Rendering",
];

const company = [
  { label: "About Us", to: "/about" },
  { label: "Our Service", to: "/services" },
  { label: "Portfolio", to: "/" },
  { label: "Our Teams", to: "/our-teams" },
  { label: "Contact", to: "/contact" },
];

export default function Footer() {
  return (
    <footer className="bg-primary-element-110 text-primary-element-0">
      <div className="mx-auto grid max-w-[1320px] gap-10 px-5 py-12 md:grid-cols-2 lg:grid-cols-4">
        <div className="flex flex-col gap-3 lg:col-span-2">
          <h2 className="text-heading-3 font-bold">PT, Multi Design Konstruksindo</h2>
          <p className="max-w-sm text-body-sm uppercase text-primary-element-50">
            Ruko Delta Niaga Blok B No. 12 – 15, Jalan Waru Delta, Suko
            Manunggal, Kecamatan Cibarusah, Kabupaten Bekasi 17530
          </p>
          <a
            href="tel:+622199131063"
            className="text-body-sm text-primary-element-20 hover:text-secondary-element-30"
          >
            (021)-99131063
          </a>
          <a
            href="mailto:multidesignci@gmail.com"
            className="text-body-sm text-primary-element-20 hover:text-secondary-element-30"
          >
            multidesignci@gmail.com
          </a>
        </div>

        <nav aria-label="Services" className="flex flex-col gap-2">
          <h3 className="mb-1 text-caption uppercase tracking-wide text-primary-element-50">
            Services
          </h3>
          {services.map((service) => (
            <span key={service} className="text-body-sm text-primary-element-20">
              {service}
            </span>
          ))}
        </nav>

        <nav aria-label="Company" className="flex flex-col gap-2">
          <h3 className="mb-1 text-caption uppercase tracking-wide text-primary-element-50">
            Company
          </h3>
          {company.map((item) => (
            <Link
              key={item.label}
              to={item.to}
              className="text-body-sm text-primary-element-20 hover:text-secondary-element-30"
            >
              {item.label}
            </Link>
          ))}
        </nav>
      </div>

      <div className="border-t border-primary-element-100">
        <p className="mx-auto max-w-[1320px] px-5 py-5 text-caption text-primary-element-60">
          © 2024 Multi Design. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
