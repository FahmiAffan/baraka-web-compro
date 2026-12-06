import { useEffect, useState } from "react";
import SectionLabel from "./SectionLabel";
import { projects } from "../../content/projects";
import { projectsSection } from "../../content/home";

const CARD_WIDTH = 309;
const ACTIVE_WIDTH = 372;
const GAP = 12;

type CarouselMetrics = {
  cardWidth: number;
  activeWidth: number;
  cardHeight: number;
  activeHeight: number;
};

/** Ukuran kartu mengecil di layar kecil agar carousel tetap muat tanpa overflow. */
function useCarouselMetrics(): CarouselMetrics {
  const [metrics, setMetrics] = useState<CarouselMetrics>({
    cardWidth: CARD_WIDTH,
    activeWidth: ACTIVE_WIDTH,
    cardHeight: 436,
    activeHeight: 502,
  });

  useEffect(() => {
    const update = () => {
      const viewport = window.innerWidth;

      if (viewport < 640) {
        setMetrics({
          cardWidth: Math.round(viewport * 0.58),
          activeWidth: Math.round(viewport * 0.7),
          cardHeight: 320,
          activeHeight: 360,
        });
      } else if (viewport < 768) {
        setMetrics({ cardWidth: 309, activeWidth: 372, cardHeight: 380, activeHeight: 420 });
      } else {
        setMetrics({ cardWidth: CARD_WIDTH, activeWidth: ACTIVE_WIDTH, cardHeight: 436, activeHeight: 502 });
      }
    };

    update();
    window.addEventListener("resize", update);

    return () => window.removeEventListener("resize", update);
  }, []);

  return metrics;
}

const cards = projects.map((project, index) => ({
  id: project.id,
  title: project.title,
  location: project.location,
  image: projectsSection.images[index % projectsSection.images.length],
}));

/** Dekorasi panah tiga dimensi di atas pagination. */
function ArrowDeco() {
  return (
    <div aria-hidden="true" className="relative mt-[6px] h-[65px] w-[122px]">
      <span
        className="absolute left-0 top-[5px] h-[60px] w-[90px] bg-[#c9cbce]"
        style={{ clipPath: "polygon(0 0, 100% 50%, 0 100%)" }}
      />
      <span
        className="absolute left-[37px] top-0 h-[65px] w-[85px] bg-[#e8bd8e] opacity-75"
        style={{ clipPath: "polygon(0 0, 100% 50%, 0 100%)" }}
      />
    </div>
  );
}

function CircleButton({
  label,
  onClick,
  disabled,
  direction,
}: {
  label: string;
  onClick: () => void;
  disabled: boolean;
  direction: "prev" | "next";
}) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      disabled={disabled}
      className="grid size-[52px] place-items-center rounded-full bg-primary-element-120 text-white transition-colors hover:bg-primary-element-100 disabled:cursor-not-allowed disabled:opacity-40"
    >
      <svg
        viewBox="0 0 24 24"
        aria-hidden="true"
        className="size-5"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {direction === "prev" ? <path d="m14 6-6 6 6 6" /> : <path d="m10 6 6 6-6 6" />}
      </svg>
    </button>
  );
}

export default function HomeProjects() {
  const [active, setActive] = useState(0);
  const metrics = useCarouselMetrics();
  const total = cards.length;

  return (
    <section id="projects" className="overflow-hidden bg-white pb-16 pt-14 md:pb-[108px] md:pt-[106px]">
      <div className="container-page grid items-start gap-10 md:grid-cols-[320px_1fr] md:gap-[48px]">
        <div className="md:pt-[114px]">
          <SectionLabel>{projectsSection.label}</SectionLabel>

          <p className="mt-5 max-w-[256px] text-[15px] leading-[26px] text-[#4b5563] sm:text-[17px] sm:leading-[28px]">
            {projectsSection.intro}
          </p>

          <ArrowDeco />

          <div className="mt-[18px] flex items-center gap-5">
            <CircleButton
              label="Project sebelumnya"
              direction="prev"
              disabled={active === 0}
              onClick={() => setActive((current) => Math.max(0, current - 1))}
            />
            <p className="min-w-[90px] text-center text-[19px] font-semibold text-primary-element-110">
              {String(active + 1).padStart(2, "0")} Of {total}
            </p>
            <CircleButton
              label="Project selanjutnya"
              direction="next"
              disabled={active === total - 1}
              onClick={() => setActive((current) => Math.min(total - 1, current + 1))}
            />
          </div>
        </div>

        <div className="-mr-5 overflow-hidden md:-mr-10">
          <div
            className="flex items-center gap-3 transition-transform duration-300 ease-out"
            style={{
              height: metrics.activeHeight,
              transform: `translateX(-${active * (metrics.cardWidth + GAP)}px)`,
            }}
          >
            {cards.map((card, index) => {
              const isActive = index === active;

              return (
                <article
                  key={card.id}
                  className="relative shrink-0 overflow-hidden rounded-lg transition-[width,height] duration-300 ease-out"
                  style={{
                    width: isActive ? metrics.activeWidth : metrics.cardWidth,
                    height: isActive ? metrics.activeHeight : metrics.cardHeight,
                  }}
                >
                  <img
                    src={card.image}
                    alt={card.title}
                    loading="lazy"
                    className="absolute inset-0 h-full w-full object-cover"
                  />
                  <div
                    aria-hidden="true"
                    className={`absolute inset-0 ${
                      isActive
                        ? "bg-gradient-to-b from-black/55 via-black/5 to-black/20"
                        : "bg-gradient-to-t from-black/70 via-black/15 to-transparent"
                    }`}
                  />
                  <div
                    className={`absolute inset-x-0 px-4 sm:px-6 ${
                      isActive ? "top-4 sm:top-5" : "bottom-4 sm:bottom-6"
                    }`}
                  >
                    <h3 className="line-clamp-3 text-[20px] font-bold uppercase leading-[1.2] text-white sm:text-[26px]">
                      {card.title}
                    </h3>
                    <p className="mt-2 text-[16px] leading-tight text-white/90 sm:text-[22px]">
                      {card.location}
                    </p>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
