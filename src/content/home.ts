/**
 * Konten halaman Home (landing page).
 * Semua teks dan data diambil dari desain "Landing Page - Desktop - v2".
 */

export type HeroStat = {
  value: string;
  label: string;
};

export type Service = {
  title: string;
  description: string;
  image: string;
};

export type AboutPoint = {
  title: string;
  body: string;
};

export const hero = {
  title: ["Engineering for", "Sustainable", "Development"],
  intro:
    "PT Multi Design Konstruksindo is an Engineering & Management Consulting firm specializing in architectural design, structural engineering, MEP systems, construction supervision, and building permit services.",
  cta: { label: "Contact Us", href: "#contact" },
};

export const heroStats: HeroStat[] = [
  { value: "12+", label: "Years of\nexperience" },
  { value: "16", label: "Professional\nexperts" },
  { value: "90", label: "Projects\ncompleted" },
];

export const servicesIntro =
  "We provide end-to-end engineering and construction consulting services that cover planning, design, supervision, and regulatory support. Backed by experienced professionals and a proven track record across diverse industries, we deliver solutions that ensure quality, efficiency, safety, and long-term value for every project.";

export const services: Service[] = [
  {
    title: "Interior Design",
    description:
      "Space planning, material selection, and detailing for comfortable, functional interiors that match your identity.",
    image: "/images/home/service-interior.jpg",
  },
  {
    title: "Arsitektur",
    description:
      "Architectural design from concept to construction drawings, aligned with site conditions, budget, and regulations.",
    image: "/images/home/service-architecture.jpg",
  },
  {
    title: "Construction & Renovate",
    description:
      "Construction and renovation supervision that keeps quality, cost, schedule, and work safety on track.",
    image: "/images/home/service-construction.jpg",
  },
  {
    title: "3D Rendering",
    description:
      "Realistic 3D visualisation and animation so you can see the final result before construction begins.",
    image: "/images/home/service-3d.jpg",
  },
];

export const about = {
  title: ["Your Trusted Partner in", "Engineering Excellence"],
  intro:
    "With more than a decade of experience, PT Multi Design Konstruksindo has successfully supported national and international clients in delivering high-quality engineering and construction projects.",
  certification: {
    title: "Certified SNI ISO 9001:2015",
    subtitle: "audited by garuda sertifikasi indonesia",
  },
  image: "/images/home/about-team.jpg",
  imageAlt: "Tim PT Multi Design Konstruksindo",
};

export const aboutPoints: AboutPoint[] = [
  {
    title: "Our Mission",
    body: "Deliver safe, efficient, and sustainable engineering and construction solutions that meet our clients' quality, cost, and schedule targets.",
  },
  {
    title: "Our Vision",
    body: "Become a trusted engineering and construction partner in Indonesia, recognised for quality, integrity, and continuous improvement.",
  },
];

export const projectsSection = {
  label: "Our Selected\nProjects",
  intro:
    "Explore our selected projects that highlight years of expertise in engineering, architecture, and construction consulting",
  /** Gambar kartu carousel; dipakai bergiliran karena data project belum punya foto sendiri. */
  images: [
    "/images/home/project-1.jpg",
    "/images/home/project-2.jpg",
    "/images/project-photo.png",
  ],
};

export const gratification = {
  label: "#StopGratification",
  title: ["Prevent corruption,", "refuse gratification."],
  intro:
    "We foster honest, professional work, uphold integrity, and stay free from gratification.",
  badge: "Rejecting all forms of bribery, direct or indirect",
  policy: {
    label: "Quality & Anti-Bribery Policy",
    title: "PT Multi Design Konstruksindo is committed to:",
    items: [
      "Meeting Customer Requirements In Quality, Anti-Bribery, And Anti-Corruption",
      "On-Time Performance With High Quality Standards",
      "Complying With ISO 9001, ISO 37001, And Applicable Laws And Regulations",
      "Continuous Improvement Across All Our Processes",
    ],
  },
};

export const companyProfile = {
  label: "Company Profile",
  intro:
    "Get to know PT Multi Design Konstruksindo through our company profile video below, from our journey and the team behind it, to the projects we have completed.",
};
