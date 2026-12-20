import SectionLabel from "./SectionLabel";
import { companyProfile } from "../../content/home";

export default function HomeCompanyProfile() {
  return (
    <section className="bg-white pb-[64px] pt-8">
      <div className="container-page">
        <SectionLabel>{companyProfile.label}</SectionLabel>

        <div className="grid items-center gap-10 md:grid-cols-2">
          <p className="max-w-[460px] text-[17px] leading-[28px] text-primary-element-70">
            {companyProfile.intro}
          </p>

          <div className="md:ml-[47px]">
            <div className="aspect-video w-full max-w-[456px] rounded-lg bg-primary-element-20" />
          </div>
        </div>
      </div>
    </section>
  );
}
