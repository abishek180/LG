import Intro from "@/components/sections/Intro";
import Hero from "@/components/sections/Hero";
import Nicknames from "@/components/sections/Nicknames";
import Reasons from "@/components/sections/Reasons";
import Eyes from "@/components/sections/Eyes";
import CatchHearts from "@/components/games/CatchHearts";
import LoveQuiz from "@/components/games/LoveQuiz";
import MemoryMatch from "@/components/games/MemoryMatch";
import Promises from "@/components/sections/Promises";
import Letter from "@/components/sections/Letter";
import GameGift from "@/components/sections/GameGift";
import XboxWish from "@/components/sections/XboxWish";
import MeetSoon from "@/components/sections/MeetSoon";
import Finale from "@/components/sections/Finale";
import HeartHUD from "@/components/ui/HeartHUD";
import CursorHearts from "@/components/ui/CursorHearts";
import RotateHint from "@/components/ui/RotateHint";
import Preloader from "@/components/ui/Preloader";
import WishCake from "@/components/sections/anniversary/WishCake";
import TogetherSince from "@/components/sections/anniversary/TogetherSince";
import Chapters from "@/components/sections/anniversary/Chapters";
import LoveCoupons from "@/components/sections/anniversary/LoveCoupons";
import Lanterns from "@/components/sections/anniversary/Lanterns";
import FireworksFinale from "@/components/sections/anniversary/FireworksFinale";
import SongDedication from "@/components/sections/anniversary/SongDedication";

export default function Home() {
  return (
    <main className="relative w-full">
      <Preloader />
      <Intro />
      <HeartHUD />
      <CursorHearts />
      <RotateHint />

      {/* ── Anniversary edition ── */}
      <WishCake />
      <TogetherSince />
      <Chapters />
      <LoveCoupons />
      <Lanterns />
      <FireworksFinale />
      <SongDedication />

      {/* ── The love story ── */}
      <Hero />
      <Nicknames />
      <Reasons />
      <Eyes />
      <CatchHearts />
      <LoveQuiz />
      <MemoryMatch />
      <Promises />
      <GameGift />
      <XboxWish />
      <Letter />
      <Finale />
      <MeetSoon />
    </main>
  );
}
