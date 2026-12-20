import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";

type NavKey = "home" | "about" | "services" | "projects" | "teams";

const navItems: { key: NavKey; label: string; to: string }[] = [
  { key: "home", label: "Home", to: "/" },
  { key: "about", label: "About Us", to: "/#about" },
  { key: "services", label: "Our Services", to: "/#services" },
  { key: "projects", label: "Our Projects", to: "/#projects" },
  // { key: "teams", label: "Our Teams", to: "/#teams" },
];

/** Urutan section di Home (sesuai urutan render) untuk menentukan tab aktif. */
const homeSections: { key: NavKey; id: string }[] = [
  { key: "about", id: "about" },
  { key: "services", id: "services" },
  { key: "projects", id: "projects" },
  // { key: "teams", id: "teams" },
];

/**
 * Menentukan tab yang aktif: route untuk halaman sendiri, dan posisi scroll
 * untuk section Home (#about / #services / #projects / #teams) supaya hanya
 * satu tab yang menyala.
 */
function useActiveNavKey(): NavKey | null {
  const { pathname } = useLocation();
  const [section, setSection] = useState<NavKey>("home");

  useEffect(() => {
    if (pathname !== "/") return;

    const update = () => {
      // Cocokkan dengan scroll-margin-top section (6rem di main.css) + sedikit
      // toleransi, karena posisi section bisa bergeser beberapa px saat gambar termuat.
      const offset = 144;
      let current: NavKey = "home";

      for (const item of homeSections) {
        const element = document.getElementById(item.id);
        if (element && element.getBoundingClientRect().top <= offset) {
          current = item.key;
        }
      }

      setSection(current);
    };

    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);

    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [pathname]);

  if (pathname === "/our-projects") return "projects";
  if (pathname === "/our-teams") return "teams";
  if (pathname !== "/") return null;
  return section;
}

function desktopLinkClass(isActive: boolean) {
  return `relative py-1 text-body-sm transition-colors after:absolute after:inset-x-0 after:-bottom-0.5 after:h-0.5 after:origin-left after:rounded-full after:bg-secondary-element-40 after:transition-transform after:duration-300 ${isActive
      ? "text-secondary-element-40 after:scale-x-100"
      : "text-primary-element-20 after:scale-x-0 hover:text-secondary-element-30 hover:after:scale-x-100"
    }`;
}

function Logo() {
  return (
    <Link to="/" className="flex items-center gap-1" aria-label="Multi Design">
      <img
        src="/logo-1.png"
        alt="Multi Design Konstruksindo"
        className="h-11 w-auto max-w-[140px] object-contain md:h-12"
      />
      {/* <span className="text-heading-3 font-extrabold ml-4 text-primary-element-20">Bintang Artakara</span> */}
      {/* <span className="text-heading-3 font-extrabold tracking-tight">
        <span className="text-[#1C904F]">M</span>
        <span className="text-[#FBF120]">a</span>
        <span className="text-[#EB3237]">n</span>
        <span className="text-primary-element-0">k</span>
      </span> */}
    </Link>
  );
}

export default function Header() {
  const [open, setOpen] = useState(false);
  const activeKey = useActiveNavKey();

  return (
    <header className="sticky top-0 z-50 bg-primary-element-110">
      <div className="mx-auto flex h-18 max-w-[1320px] items-center px-5">
        <Logo />

        <nav className="ml-auto hidden items-center gap-8 md:flex">
          {navItems.map((item) => {
            const isActive = activeKey === item.key;

            return (
              <Link
                key={item.key}
                to={item.to}
                aria-current={isActive ? "page" : undefined}
                className={desktopLinkClass(isActive)}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <Link
          to="/#contact"
          className="ml-8 hidden rounded-full border border-secondary-element-utama px-5 py-1.5 text-body-sm text-secondary-element-30 transition-colors hover:bg-secondary-element-utama hover:text-primary-element-0 md:inline-flex"
        >
          Contact Us
        </Link>

        <button
          type="button"
          onClick={() => setOpen((current) => !current)}
          aria-expanded={open}
          aria-label="Buka menu"
          className="ml-auto grid size-9 place-items-center text-primary-element-0 md:hidden"
        >
          <svg
            viewBox="0 0 24 24"
            aria-hidden="true"
            className="size-6"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          >
            {open ? (
              <>
                <path d="m6 6 12 12" />
                <path d="m18 6-12 12" />
              </>
            ) : (
              <>
                <path d="M4 7h16" />
                <path d="M4 12h16" />
                <path d="M4 17h16" />
              </>
            )}
          </svg>
        </button>
      </div>

      {open && (
        <div className="border-t border-primary-element-100 md:hidden">
          <nav className="mx-auto flex max-w-[1320px] flex-col gap-1 px-5 py-4">
            {navItems.map((item) => {
              const isActive = activeKey === item.key;

              return (
                <Link
                  key={item.key}
                  to={item.to}
                  aria-current={isActive ? "page" : undefined}
                  onClick={() => setOpen(false)}
                  className={`rounded px-2 py-2 text-body-sm ${isActive
                      ? "bg-white/5 text-secondary-element-40"
                      : "text-primary-element-20"
                    }`}
                >
                  {item.label}
                </Link>
              );
            })}
            <Link
              to="/#contact"
              onClick={() => setOpen(false)}
              className="mt-2 rounded-full border border-secondary-element-utama px-4 py-2 text-center text-body-sm text-secondary-element-30"
            >
              Contact Us
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
}