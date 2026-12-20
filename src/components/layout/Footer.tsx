import { Link } from "react-router-dom";

const services = [
  "Web Development",
  "Server Infrastructure",
  "IT Solutions",
  "Network & Security",
  "Artificial Intelligence",
];

const company = [
  { label: "About Us", to: "/#about" },
  { label: "Our Service", to: "/#services" },
  { label: "Portfolio", to: "/#projects" },
  { label: "Credentials", to: "/#credentials" },
  { label: "Contact", to: "/#contact" },
];

const addressLines = [
  // "Ruko Delta Niaga Blok B No. 12 - 15 Jalan Waru Delta",
  // "Silicon 2 Lippo Cikarang Kecamatan Cikarang Selatan",
  "Jakarta",
];

export default function Footer() {
  return (
    <footer id="contact" className="scroll-mt-24 bg-primary-element-120 text-white">
      <div className="container-page grid gap-10 pb-[66px] pt-[66px] md:grid-cols-[1fr_263px_91px] md:gap-0">
        <div>
          <h2 className="text-[20px] font-bold leading-[28px]">PT. Multi Design Konstruksindo</h2>
          <p className="mt-[10px] text-[15px] uppercase leading-[28px] text-primary-element-20">
            {addressLines.map((line) => (
              <span key={line} className="block">
                {line}
              </span>
            ))}
          </p>
          <a
            href="tel:+622189910063"
            className="mt-[5px] block text-[15px] leading-[28px] text-primary-element-20 hover:text-secondary-element-30"
          >
            +62 852-8455-1435
          </a>
          <a
            href="mailto:multidesignk@gmail.com"
            className="mt-[5px] block text-[15px] leading-[28px] text-primary-element-20 hover:text-secondary-element-30"
          >
            admin@bintangartakara.com
          </a>
        </div>

        <nav aria-label="Service">
          <h3 className="text-[16px] font-semibold leading-[24px] text-white">Service</h3>
          <ul className="mt-[11px]">
            {services.map((service) => (
              <li key={service} className="text-[16px] leading-[30px] text-primary-element-20">
                {service}
              </li>
            ))}
          </ul>
        </nav>

        <nav aria-label="Company">
          <h3 className="text-[16px] font-semibold leading-[24px] text-white">Company</h3>
          <ul className="mt-[11px]">
            {company.map((item) => (
              <li key={item.label}>
                <Link
                  to={item.to}
                  className="block text-[16px] leading-[30px] text-primary-element-20 hover:text-secondary-element-30"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>

      <div className="border-t border-white/10">
        <p className="container-page pb-[16px] pt-3 text-[15px] leading-[24px] text-primary-element-40">
          © 2024 Multi Design. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
