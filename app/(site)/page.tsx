import Hero from "@/components/Hero";
import Statement from "@/components/Statement";
import Lineup from "@/components/Lineup";
import Details from "@/components/Details";
import Artists from "@/components/Artists";
import Sponsors from "@/components/Sponsors";
import TicketsSection from "@/components/TicketsSection";
import AfterNight from "@/components/AfterNight";

export default function Home() {
  return (
    <>
      <Hero />
      <Statement />
      <Lineup />
      {/* <Intro /> */}
      <Details />
      <Artists />
      <Sponsors />
      <TicketsSection />
      <AfterNight />
    </>
  );
}
