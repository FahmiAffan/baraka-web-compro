export type ProjectStatus = "finished" | "ongoing";

export type Project = {
  id: number;
  title: string;
  subtitle?: string;
  location: string;
  year: string;
  status: ProjectStatus;
  image: string;
};

const IMAGE = "/images/project-photo.png";

export const projects: Project[] = [
  {
    id: 1,
    title: "Pabrik Pakan Ternak PT Evergreen Seafer Feed",
    subtitle: "Your Trusted Partner in Engineering Excellence",
    location: "Cibarusah, Bekasi",
    year: "2024",
    status: "finished",
    image: IMAGE,
  },
  {
    id: 2,
    title: "Gudang Distribusi Delta Niaga",
    subtitle: "Your Trusted Partner in Engineering Excellence",
    location: "Bekasi",
    year: "2024",
    status: "ongoing",
    image: IMAGE,
  },
  {
    id: 3,
    title: "Kantor Operasional Cikarang",
    subtitle: "Your Trusted Partner in Engineering Excellence",
    location: "Cikarang, Bekasi",
    year: "2023",
    status: "finished",
    image: IMAGE,
  },
  {
    id: 4,
    title: "Renovasi Workshop Produksi",
    subtitle: "Your Trusted Partner in Engineering Excellence",
    location: "Karawang",
    year: "2023",
    status: "finished",
    image: IMAGE,
  },
  {
    id: 5,
    title: "Fasilitas Cold Storage Terpadu",
    subtitle: "Your Trusted Partner in Engineering Excellence",
    location: "Bekasi",
    year: "2025",
    status: "ongoing",
    image: IMAGE,
  },
  {
    id: 6,
    title: "Mezzanine Area Penyimpanan",
    subtitle: "Your Trusted Partner in Engineering Excellence",
    location: "Bogor",
    year: "2022",
    status: "finished",
    image: IMAGE,
  },
  {
    id: 7,
    title: "Interior Kantor Pusat Multi Design",
    subtitle: "Your Trusted Partner in Engineering Excellence",
    location: "Jakarta Selatan",
    year: "2022",
    status: "finished",
    image: IMAGE,
  },
  {
    id: 8,
    title: "Gedung Serbaguna Kawasan Industri",
    subtitle: "Your Trusted Partner in Engineering Excellence",
    location: "Tangerang",
    year: "2021",
    status: "finished",
    image: IMAGE,
  },
  {
    id: 9,
    title: "Pabrik Pengolahan Air Bersih",
    subtitle: "Your Trusted Partner in Engineering Excellence",
    location: "Bekasi",
    year: "2025",
    status: "ongoing",
    image: IMAGE,
  },
  {
    id: 10,
    title: "Ruko Delta Niaga Blok B",
    subtitle: "Your Trusted Partner in Engineering Excellence",
    location: "Cibarusah, Bekasi",
    year: "2021",
    status: "finished",
    image: IMAGE,
  },
  {
    id: 11,
    title: "3D Rendering Masterplan Kawasan",
    subtitle: "Your Trusted Partner in Engineering Excellence",
    location: "Purwakarta",
    year: "2024",
    status: "finished",
    image: IMAGE,
  },
  {
    id: 12,
    title: "Lini Produksi dan Instalasi MEP",
    subtitle: "Your Trusted Partner in Engineering Excellence",
    location: "Cikarang, Bekasi",
    year: "2025",
    status: "ongoing",
    image: IMAGE,
  },
  {
    id: 13,
    title: "Pagar dan Gate Kawasan Pabrik",
    subtitle: "Your Trusted Partner in Engineering Excellence",
    location: "Karawang",
    year: "2020",
    status: "finished",
    image: IMAGE,
  },
];
