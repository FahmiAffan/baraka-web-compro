import { useState } from "react";
import { Link, NavLink } from "react-router-dom";

const navItems = [
  { label: "Home", to: "/", hash: null },
  { label: "About Us", to: "/#about", hash: null },
  { label: "Our Services", to: "/#services", hash: null },
  { label: "Our Projects", to: "/our-projects", hash: null },
  { label: "Our Teams", to: "/our-teams", hash: null },
];

function Logo() {
  return (
    <Link to="/" className="flex items-center gap-1" aria-label="Multi Design">
      <span className="text-heading-3 font-extrabold tracking-tight">
        <span className="text-[#1C904F]">M</span>
        <span className="text-[#FBF120]">a</span>
        <span className="text-[#EB3237]">n</span>
        <span className="text-primary-element-0">k</span>
      </span>
    </Link>
  );
}

export default function Header() {
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 bg-primary-element-110">
      <div className="mx-auto flex h-18 max-w-[1320px] items-center px-5">
        <Logo />

        <nav className="ml-auto hidden items-center gap-8 md:flex">
          {navItems.map((item) => (
            <NavLink
              key={item.label}
              to={item.to}
              end={item.to === "/"}
              className={({ isActive }) =>
                `text-body-sm transition-colors ${
                  isActive
                    ? "text-secondary-element-40"
                    : "text-primary-element-20 hover:text-secondary-element-30"
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <Link
          to="/contact"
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
            {navItems.map((item) => (
              <NavLink
                key={item.label}
                to={item.to}
                end={item.to === "/"}
                onClick={() => setOpen(false)}
                className={({ isActive }) =>
                  `rounded px-2 py-2 text-body-sm ${
                    isActive
                      ? "text-secondary-element-40"
                      : "text-primary-element-20"
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
            <Link
              to="/contact"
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