import type { Metadata } from "next";
import CounterLoader from "@/components/mv/CounterLoader";
import MegaHero from "@/components/mv/MegaHero";
import VelocityMarquee from "@/components/mv/VelocityMarquee";
import EmojiCard from "@/components/mv/EmojiCard";
import CurtainFooter from "@/components/mv/CurtainFooter";
import PosterWall from "@/components/sections/us/PosterWall";
import LittleThings from "@/components/sections/us/LittleThings";
import UsFrame from "@/components/sections/us/UsFrame";
import AboutHer from "@/components/sections/us/AboutHer";
import SinceBig from "@/components/sections/us/SinceBig";
import DoesToMe from "@/components/sections/us/DoesToMe";
import LoveSlot from "@/components/sections/us/LoveSlot";
import Survived from "@/components/sections/us/Survived";
import KissPill from "@/components/sections/us/KissPill";
import PhotoStack from "@/components/sections/us/PhotoStack";
import HotWheels from "@/components/sections/us/HotWheels";
import { photos } from "@/content/us";
import OurSky from "@/components/sections/made-for-us/OurSky";
import SmileUnlock from "@/components/sections/made-for-us/SmileUnlock";
import Heartbeat from "@/components/sections/made-for-us/Heartbeat";
import SnowGlobe from "@/components/sections/made-for-us/SnowGlobe";
import TouchAcross from "@/components/sections/made-for-us/TouchAcross";
import { marquees, occasionHero } from "@/content/occasions";
import { frames } from "@/content/us";

export const metadata: Metadata = { title: "Made only for us 🫶" };

const hero = occasionHero.us;
const CARDS = [
  { e: "🌌", bg: "#0a1a5c", label: "Our sky", ink: "#ffe6ad" },
  { e: "😊", bg: "#f5c56b", label: "Smile" },
  { e: "💗", bg: "#ff8fb8", label: "Heartbeat" },
  { e: "❄️", bg: "#7cc4ff", label: "Snow globe" },
  { e: "🫶", bg: "#1f3cff", label: "900 km", ink: "#eef4ff" },
];

/** Just us: the full matvoyce-style page (content sits above a curtain footer). */
export default function UsPage() {
  return (
    <main className="relative w-full">
      <CounterLoader tasks={["globe3d"]} caption="Made only for us" />

      <div className="relative z-10 bg-powder">
        <MegaHero
          words={hero.words as [string, string]}
          left={hero.left}
          right={hero.right}
          cards={[
            ...photos.slice(0, 3).map((p) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img key={p.src} decoding="async" src={p.src} alt={p.caption} className="h-full w-full object-cover" style={{ objectPosition: p.pos }} />
            )),
            ...CARDS.map((c) => <EmojiCard key={c.label} {...c} />),
          ]}
          stickers={[
            { e: "🫶", bg: "#1f3cff", className: "left-[8%] top-[30%] h-[15vw] w-[15vw] text-[7vw] md:left-[42%] md:top-[18%] md:h-[6vw] md:w-[6vw] md:text-[3vw]" },
            { e: "📍", bg: "#f5c56b", className: "bottom-[16%] right-[10%] h-[14vw] w-[14vw] text-[6.5vw] md:bottom-[14%] md:right-[40%] md:h-[5.5vw] md:w-[5.5vw] md:text-[2.6vw]" },
            { e: "✨", bg: "#7cc4ff", className: "bottom-[22%] left-[12%] h-[13vw] w-[13vw] text-[6vw] md:bottom-[18%] md:left-[18%] md:h-[5vw] md:w-[5vw] md:text-[2.4vw]" },
          ]}
          frame={
            <div className="flex h-full w-full flex-col items-center justify-center bg-[radial-gradient(80%_70%_at_50%_30%,#14287a_0%,#081443_55%,#040a2c_100%)] px-[5vw] text-center text-powder">
              <p className="text-xs font-semibold uppercase tracking-[0.4em] text-gold md:text-sm">{hero.frameKicker}</p>
              <h2 className="mt-4 font-judge text-[13vw] md:text-[8vw]">
                <span className="block">{hero.frameTitle[0]}</span>
                <span className="gold-shine block">{hero.frameTitle[1]}</span>
              </h2>
            </div>
          }
        />
        <PosterWall />
        <VelocityMarquee items={marquees.us} />
        <LittleThings kicker="12 December 2026 · Chennai" title={["Moments", "I replay"]} />
        <PhotoStack />
        <HotWheels />
        <UsFrame id="our-sky" {...frames["our-sky"]}>
          <OurSky />
        </UsFrame>
        <AboutHer />
        <UsFrame id="smile" {...frames.smile}>
          <SmileUnlock />
        </UsFrame>
        <SinceBig />
        <UsFrame id="heartbeat" {...frames.heartbeat}>
          <Heartbeat />
        </UsFrame>
        <DoesToMe />
        <UsFrame id="snow-globe" {...frames["snow-globe"]}>
          <SnowGlobe />
        </UsFrame>
        <LoveSlot />
        <UsFrame id="touch" {...frames.touch}>
          <TouchAcross />
        </UsFrame>
        <Survived />
        <KissPill />
      </div>

      <CurtainFooter />
    </main>
  );
}
