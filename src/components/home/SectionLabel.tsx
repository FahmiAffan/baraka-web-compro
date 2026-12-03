import type { ReactNode } from "react";

type SectionLabelProps = {
  children: ReactNode;
  className?: string;
};

/** Label section: garis oranye vertikal + judul oranye (dipakai di semua section Home). */
export default function SectionLabel({ children, className = "" }: SectionLabelProps) {
  return (
    <p
      className={`flex items-center gap-[13px] text-[26px] font-semibold leading-[36px] text-secondary-element-utama ${className}`}
    >
      <span
        aria-hidden="true"
        className="h-[49px] w-1 shrink-0 self-center bg-secondary-element-utama"
      />
      <span className="whitespace-pre-line">{children}</span>
    </p>
  );
}
