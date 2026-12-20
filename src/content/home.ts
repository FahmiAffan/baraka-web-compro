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
  "Empowering Your Business Through Technology We deliver innovative, reliable, and scalable technology solutions designed to help businesses grow, improve operational efficiency, and navigate digital transformation.";

export const services: Service[] = [
  {
    title: "Web Development",
    description:
      "Building modern, responsive, and scalable web applications tailored to your business needs.",
    image: "/images/home/web-development.png",
  },
  {
    title: "Server Infrastructure",
    description:
      "Designing and managing reliable, scalable, and high-performance server infrastructures for business operations.",
    image: "/images/home/server.png",
  },
  {
    title: "IT Solutions",
    description:
      "Delivering tailored technology solutions to streamline operations and improve business efficiency.",
    image: "/images/home/solution.png",
  },
  {
    title: "Network & Security",
    description:
      "Building secure and reliable networks to protect your systems, data, and business operations.",
    image: "/images/home/network.png",
  },
  {
    title: "Artificial Intelligence",
    description:
      "Leveraging AI to automate processes, unlock insights, and build intelligent business solutions.",
    image: "/images/home/AI.png",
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
