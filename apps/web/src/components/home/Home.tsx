import HeroHeader from "./sections/HeroHeader";
import HeroBanner from "./sections/HeroBanner";
import HeroLogin from "./sections/HeroLogin";
import Beneficios from "./sections/Beneficios";
import HeroFooter from "./sections/HeroFooter";

export default function Home() {
  return (
    <div className="flex flex-col w-full ">
      <HeroHeader />
      <HeroLogin />
      <HeroBanner />
      <Beneficios />
      <HeroFooter />
    </div>
  );
}
