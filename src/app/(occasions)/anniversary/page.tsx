import type { Metadata } from "next";
import Preloader from "@/components/ui/Preloader";
import MegaHero from "@/components/mv/MegaHero";
import ChapterTitle from "@/components/mv/ChapterTitle";
import VelocityMarquee from "@/components/mv/VelocityMarquee";
import NextPage from "@/components/mv/NextPage";
import YearsText from "@/components/mv/YearsText";
import { POSTERS } from "@/components/ui/FunkyPosters";
import WishCake from "@/components/sections/anniversary/WishCake";
import TogetherSince from "@/components/sections/anniversary/TogetherSince";
import Chapters from "@/components/sections/anniversary/Chapters";
import LoveCoupons from "@/components/sections/anniversary/LoveCoupons";
import Lanterns from "@/components/sections/anniversary/Lanterns";
import FireworksFinale from "@/components/sections/anniversary/FireworksFinale";
import SongDedication from "@/components/sections/anniversary/SongDedication";
import { dividers, marquees, occasionHero } from "@/content/occasions";

export const metadata: Metadata = { title: "Happy Anniversary, Chellakutty 💍" };

const hero = occasionHero.anniversary;
const d = dividers.anniversary;

export default function AnniversaryPage() {
  return (
    <main className="relative w-full">
      <Preloader
        tasks={["cake3d"]}
        phrases={["Lighting the anniversary candles 🕯️", "Counting every day since 2018…", "Wrapping your anniversary gift 🎁", "Polishing every year of memories ✨", "Almost ready, Chellakutty 💙"]}
        caption="Happy anniversary · Loading all our years together"
      />

      <MegaHero
        words={hero.words as [string, string]}
        left={hero.left}
        right={hero.right}
        cards={POSTERS.map((P, i) => (
          <P key={i} />
        ))}
        stickers={[
          { e: "💍", bg: "#1f3cff", className: "left-[8%] top-[30%] h-[15vw] w-[15vw] text-[7vw] md:left-[44%] md:top-[18%] md:h-[6vw] md:w-[6vw] md:text-[3vw]" },
          { e: "{years}", bg: "#f5c56b", className: "bottom-[16%] right-[10%] h-[15vw] w-[15vw] font-judge text-[8vw] text-ink md:bottom-[14%] md:right-[38%] md:h-[6vw] md:w-[6vw] md:text-[3.4vw]" },
          { e: "🎂", bg: "#7cc4ff", className: "bottom-[22%] left-[12%] h-[13vw] w-[13vw] text-[6vw] md:bottom-[18%] md:left-[18%] md:h-[5vw] md:w-[5vw] md:text-[2.4vw]" },
        ]}
        frame={
          <div className="flex h-full w-full flex-col items-center justify-center bg-[radial-gradient(80%_70%_at_50%_40%,#1f3cff_0%,#0a1a5c_55%,#040a2c_100%)] px-[5vw] text-center text-powder">
            <p className="text-xs font-semibold uppercase tracking-[0.4em] text-gold md:text-sm">
              <YearsText text={hero.frameKicker} />
            </p>
            <h2 className="mt-4 font-judge text-[15vw] md:text-[9vw]">
              <span className="block">
                <YearsText text={hero.frameTitle[0]} />
              </span>
              <span className="gold-shine block">{hero.frameTitle[1]}</span>
            </h2>
            <p className="mt-6 max-w-md text-base text-ice/80 md:text-lg">Keep scrolling, Chellakutty. There&apos;s a cake waiting for you 🎂</p>
          </div>
        }
      />

      <VelocityMarquee items={marquees.anniversary} />
      <ChapterTitle {...d.wish} caption="Turn your mic on 🎤" />
      <WishCake />
      <TogetherSince />
      <ChapterTitle {...d.time} />
      <Chapters />
      <ChapterTitle {...d.gifts} />
      <LoveCoupons />
      <Lanterns />
      <FireworksFinale />
      <ChapterTitle {...d.song} caption="Sound on 🔊" />
      <SongDedication />
      <NextPage from="/anniversary" />
    </main>
  );
}
