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
import CounterLoader from "@/components/mv/CounterLoader";
import ScrollPill from "@/components/mv/ScrollPill";
import VelocityMarquee from "@/components/mv/VelocityMarquee";
import ChapterTitle from "@/components/mv/ChapterTitle";
import HomeFrame from "@/components/mv/HomeFrame";
import CurtainFooter from "@/components/mv/CurtainFooter";
import PosterWall from "@/components/sections/us/PosterWall";
import LittleThings from "@/components/sections/us/LittleThings";
import DaysCounter from "@/components/sections/home/DaysCounter";
import Talents from "@/components/sections/home/Talents";
import PhotoStack from "@/components/sections/us/PhotoStack";
import { her } from "@/content/love";
import { homeDividers as d, homeIndex, loaderPhrases, talents } from "@/content/home";

/**
 * Home: the love story, in the matvoyce theme. Every section's content is the
 * same; it now sits on a cream page with framed "screens", giant echo type,
 * chapter cards, a chapter index and a curtain footer.
 */
export default function Home() {
  return (
    <main className="mv-home relative w-full">
      <CounterLoader tasks={["heart3d", "console3d", "meet3d"]} caption={`For ${her.name} 💙`} phrases={loaderPhrases} />
      <Intro />
      <HeartHUD />
      <CursorHearts />
      <RotateHint />
      <ScrollPill />

      <div className="relative z-10 bg-powder">
        <Hero />
        <VelocityMarquee items={[her.name, ...her.nicknames]} />
        <LittleThings items={homeIndex.items} kicker={homeIndex.kicker} title={homeIndex.title} />

        <ChapterTitle light id="ch-names" {...d.names} />
        <HomeFrame>
          <Nicknames />
        </HomeFrame>
        <DaysCounter />

        <ChapterTitle light id="ch-reasons" {...d.reasons} />
        <Reasons />

        <ChapterTitle light id="ch-talents" {...talents.divider} />
        <Talents />

        <ChapterTitle light id="ch-eyes" {...d.eyes} />
        <HomeFrame>
          <Eyes />
        </HomeFrame>
        <PosterWall />

        <ChapterTitle light id="ch-games" {...d.games} />
        <CatchHearts />
        <LoveQuiz />
        <MemoryMatch />

        <ChapterTitle light id="ch-promises" {...d.promises} />
        <HomeFrame>
          <Promises />
        </HomeFrame>

        <ChapterTitle light id="ch-player2" {...d.player2} />
        <HomeFrame>
          <GameGift />
        </HomeFrame>
        <HomeFrame>
          <XboxWish />
        </HomeFrame>

        <ChapterTitle light id="ch-letter" {...d.letter} />
        <Letter />
        <HomeFrame>
          <Finale />
        </HomeFrame>

        <ChapterTitle light id="ch-meet" {...d.meet} />
        <HomeFrame>
          <MeetSoon />
        </HomeFrame>
        <PhotoStack />
      </div>

      <CurtainFooter />
    </main>
  );
}
