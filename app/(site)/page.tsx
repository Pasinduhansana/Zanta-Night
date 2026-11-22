import Hero from "@/components/Hero";
import Statement from "@/components/Statement";
import Intro from "@/components/Intro";
import Lineup from "@/components/Lineup";
import Experience from "@/components/Experience";
import Details from "@/components/Details";
import Sponsors from "@/components/Sponsors";
import TicketsSection from "@/components/TicketsSection";
import AfterNight from "@/components/AfterNight";

export default function Home() {
  return (
    <>
      <Hero />
      <Statement />
      <Intro />
      <Lineup />
      <Experience />
      <Details />
      <Sponsors />
      <TicketsSection />
      <AfterNight />
    </>
  );
}
