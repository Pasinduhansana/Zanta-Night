import Hero from "@/components/Hero";
import Statement from "@/components/Statement";
import Intro from "@/components/Intro";
import Lineup from "@/components/Lineup";
import Details from "@/components/Details";
import Sponsors from "@/components/Sponsors";
import TicketsSection from "@/components/TicketsSection";
import AfterNight from "@/components/AfterNight";

export default function Home() {
  return (
    <>
      <Hero />
      <Lineup />
      <Statement />
      {/* <Intro /> */}
      <Details />
      <Sponsors />
      <TicketsSection />
      <AfterNight />
    </>
  );
}
