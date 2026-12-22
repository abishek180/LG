import type { Metadata } from "next";
import Preloader from "@/components/ui/Preloader";
import MegaHero from "@/components/mv/MegaHero";
import ChapterTitle from "@/components/mv/ChapterTitle";
import VelocityMarquee from "@/components/mv/VelocityMarquee";
import NextPage from "@/components/mv/NextPage";
import EmojiCard from "@/components/mv/EmojiCard";
import ChristmasGate from "@/components/sections/christmas/ChristmasGate";
import ChristmasLock from "@/components/sections/christmas/ChristmasLock";
import SnowNight from "@/components/sections/christmas/SnowNight";
import GiftWall from "@/components/sections/christmas/GiftWall";
import TreeDecorate from "@/components/sections/christmas/TreeDecorate";
import ChristmasLetter from "@/components/sections/christmas/ChristmasLetter";
import RingReveal from "@/components/sections/christmas/RingReveal";
import GoldShower from "@/components/sections/christmas/GoldShower";
import { dividers, marquees, occasionHero } from "@/content/occasions";

export const metadata: Metadata = { title: "Merry Christmas, Chellakutty 🎄" };

const hero = occasionHero.christmas;
const d = dividers.christmas;
const CARDS = [
  { e: "🎄", bg: "#0e6249", label: "Our tree", ink: "#ffe6ad" },
  { e: "🎁", bg: "#f5c56b", label: "12 gifts" },
  { e: "⛄", bg: "#dbeaff", label: "Let it snow" },
  { e: "🦌", bg: "#1f3cff", label: "Ho ho ho", ink: "#eef4ff" },
  { e: "💌", bg: "#ff8fb8", label: "Dear Santa" },
];
const PHRASES = ["Hanging the fairy lights ✨", "Wrapping twelve little gifts 🎁", "Making it snow in Chennai ❄️", "Writing to Santa 💌", "Almost ready, Chellakutty 💙"];

export default function ChristmasPage() {
  return (
    <main className="relative w-full">
      <ChristmasGate
        locked={
          <>
            <Preloader tasks={[]} phrases={["Checking the calendar 📅", "Hiding the presents 🎁", "Shhh… 🤫"]} caption="The Christmas page" />
            <ChristmasLock />
          </>
        }
      >
        <Preloader tasks={["tree3d"]} phrases={PHRASES} caption="Merry Christmas · Loading something made only for you" />
        <MegaHero
          words={hero.words as [string, string]}
          left={hero.left}
          right={hero.right}
          cards={CARDS.map((c) => (
            <EmojiCard key={c.label} {...c} />
          ))}
          stickers={[
            { e: "🎄", bg: "#0e6249", className: "left-[8%] top-[30%] h-[15vw] w-[15vw] text-[7vw] md:left-[44%] md:top-[18%] md:h-[6vw] md:w-[6vw] md:text-[3vw]" },
            { e: "⭐", bg: "#f5c56b", className: "bottom-[16%] right-[10%] h-[14vw] w-[14vw] text-[6.5vw] md:bottom-[14%] md:right-[40%] md:h-[5.5vw] md:w-[5.5vw] md:text-[2.6vw]" },
            { e: "❄️", bg: "#7cc4ff", className: "bottom-[22%] left-[12%] h-[13vw] w-[13vw] text-[6vw] md:bottom-[18%] md:left-[18%] md:h-[5vw] md:w-[5vw] md:text-[2.4vw]" },
          ]}
          frame={
            <div className="flex h-full w-full flex-col items-center justify-center bg-[linear-gradient(180deg,#040a2c_0%,#0a1a5c_60%,#1d3a9e_100%)] px-[5vw] text-center text-powder">
              <p className="text-xs font-semibold uppercase tracking-[0.4em] text-gold md:text-sm">{hero.frameKicker}</p>
              <h2 className="mt-4 font-judge text-[13vw] md:text-[8vw]">
                <span className="block">{hero.frameTitle[0]}</span>
                <span className="gold-shine block">{hero.frameTitle[1]}</span>
              </h2>
              <p className="mt-6 max-w-md text-base text-ice/80 md:text-lg">Grab a blanket, Bujjukutty. Keep scrolling ❄️</p>
            </div>
          }
        />
        <VelocityMarquee items={marquees.christmas} />
        <SnowNight />
        <ChapterTitle {...d.gifts} />
        <GiftWall />
        <ChapterTitle {...d.tree} caption="Tap the tree 🎄" />
        <TreeDecorate />
        <ChapterTitle {...d.letter} />
        <ChristmasLetter />
        <RingReveal />
        <GoldShower />
        <NextPage from="/christmas" />
      </ChristmasGate>
    </main>
  );
}
