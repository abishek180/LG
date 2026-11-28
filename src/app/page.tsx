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

export default function Home() {
  return (
    <main className="relative w-full">
      <Preloader />
      <Intro />
      <HeartHUD />
      <CursorHearts />
      <RotateHint />

      <Hero />
      <Nicknames />
      <Reasons />
      <Eyes />
      <CatchHearts />
      <LoveQuiz />
      <MemoryMatch />
      <Promises />
      <GameGift />
      <MeetSoon />
      <XboxWish />
      <Letter />
      <Finale />
    </main>
  );
}
