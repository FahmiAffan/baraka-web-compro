import HomeHero from "../../components/home/HomeHero";
import HomeServices from "../../components/home/HomeServices";
import HomeAbout from "../../components/home/HomeAbout";
import HomeProjects from "../../components/home/HomeProjects";
// import HomeTeams from "../../components/home/HomeTeams";
import HomeGratification from "../../components/home/HomeGratification";
// import HomeCompanyProfile from "../../components/home/HomeCompanyProfile";

export default function Home() {
  return (
    <>
      <HomeHero />
      <HomeAbout />
      <HomeServices />
      <HomeProjects />
      {/* <HomeTeams /> */}
      <HomeGratification />
      {/* <HomeCompanyProfile /> */}
    </>
  );
}
