// ─────────────────────────────────────────────────────────────
//  ALL the words on the website live here. Edit freely 💙
// ─────────────────────────────────────────────────────────────

export const her = {
  name: "Anusree",
  nicknames: ["Chellakutty", "Bujjukutty", "Darling", "Boobie"],
};

/** Hanging ID badges (Nicknames section) */
export const badges = [
  {
    name: "Chellakutty",
    role: "Chief Cuteness Officer",
    clearance: "Unlimited hugs",
    note: "Used when you're being too cute to handle",
  },
  {
    name: "Bujjukutty",
    role: "Head of Making Me Smile",
    clearance: "All-day cuddles",
    note: "Used when I want to squeeze your cheeks",
  },
  {
    name: "Darling",
    role: "Owner of My Heart™",
    clearance: "Lifetime access",
    note: "Used when I'm being smooth (I'm always smooth)",
  },
  {
    name: "Boobie",
    role: "Professional Cuddle Partner",
    clearance: "Top secret 🤫",
    note: "Used when nobody else is listening",
  },
];

/** Reasons I'm obsessed with you */
export const reasons = [
  { n: "01", title: "You're unreal gorgeous", body: "Head to toe, every single inch of you. I'm honestly obsessed and I'm not even sorry." },
  { n: "02", title: "You treat me like your baby", body: "The way you pamper me, feed me, scold me, fix me. I'm a grown man and I'm your baby. Proudly." },
  { n: "03", title: "You're my second mother", body: "You care for me the way only a mother does. That kind of love? Nobody else on earth gives me that." },
  { n: "04", title: "Those eyes", body: "One look from you and my whole brain goes blank. (There's a whole section about this. Keep scrolling.)" },
  { n: "05", title: "Obsessed is an understatement", body: "I think about you when I wake up, when I eat, when I sleep. My phone's screen time is 90% you." },
  { n: "06", title: "Your angry face", body: "You get mad at me and somehow you're still the cutest thing I've ever seen. How is that legal?" },
  { n: "07", title: "You make home feel like a person", body: "Wherever you are, that's where I want to be. That's home now." },
  { n: "08", title: "You chose me", body: "Out of everyone in the world, you picked me. I'll spend my whole life making sure you never regret it." },
];

/** Dedicated eyes section */
export const eyesLines = [
  "I've seen oceans.",
  "I've seen stars.",
  "Nothing comes close",
  "to the way your eyes look at me.",
];

/**
 * The impossible quiz about us: 12 s per question, 3 lives, options shuffle.
 * "{days}" / "{days±n}" are filled in live with our real day count.
 */
export type QuizOption = { label: string; correct: boolean; reply?: string; runaway?: boolean };
export type QuizQuestion = { q: string; hint?: string; options: QuizOption[]; win: string };
export const quiz: QuizQuestion[] = [
  {
    q: "When did our story start?",
    options: [
      { label: "9 Dec 2018", correct: true },
      { label: "12 Dec 2018", correct: false, reply: "12 December is when we MET, silly. 😤" },
      { label: "9 Nov 2018", correct: false, reply: "A whole month early? Wow. 🙄" },
      { label: "9 Dec 2019", correct: false, reply: "You just deleted a year of us. 😭" },
    ],
    win: "Correct. The best day of my life. 💙",
  },
  {
    q: "Spell my favourite name for you.",
    hint: "Look very carefully 👀",
    options: [
      { label: "Chelakutty", correct: false, reply: "One L?? Who is that girl? 😤" },
      { label: "Chellakutty", correct: true },
      { label: "Chellakuty", correct: false, reply: "Missing a T. Missing my love. 😒" },
      { label: "Chellakkutty", correct: false, reply: "Too many K's, too little attention. 😂" },
    ],
    win: "Perfect spelling. Perfect girl. ✨",
  },
  {
    q: "Chennai ↔ Kanyakumari. How far apart are we?",
    options: [
      { label: "600 km", correct: false, reply: "It FEELS longer than that. 😩" },
      { label: "900 km", correct: true },
      { label: "1,200 km", correct: false, reply: "Don't make it worse! 😭" },
      { label: "0 km", correct: false, reply: "Only on 12.12.2026. 🥹 Normally: more." },
    ],
    win: "900 km. And I'd still run all of it. 🏃‍♂️",
  },
  {
    q: "Tap the one that is NOT true.",
    hint: "Read the question twice 😏",
    options: [
      { label: "You love me", correct: false, reply: "That's TRUE. Read again, genius. 😌" },
      { label: "I'm your baby", correct: false, reply: "Also true. Very true. 🍼" },
      { label: "I always win our fights", correct: true },
      { label: "You're beautiful", correct: false, reply: "Scientifically true. Try again. 💙" },
    ],
    win: "Correct. YOU always win. (with that sad face 🥺)",
  },
  {
    q: "How many Hot Wheels F1 cars did you gift me?",
    options: [
      { label: "3", correct: false, reply: "You forgot two cars?! 😱" },
      { label: "4", correct: false, reply: "So close. Count again. 🏎️" },
      { label: "5", correct: true },
      { label: "6", correct: false, reply: "I wish! 😂 (hint hint)" },
    ],
    win: "Five! Still in the box. Museum piece. 🏁",
  },
  {
    q: "Exactly how many days have we been together?",
    hint: "Every day counts 😤",
    options: [
      { label: "{days-1}", correct: false, reply: "You missed TODAY? 😭" },
      { label: "{days}", correct: true },
      { label: "{days+10}", correct: false, reply: "Adding days now? Cute, but wrong. 😂" },
      { label: "{days-30}", correct: false, reply: "A whole month missing! 😩" },
    ],
    win: "Every single day. Counted. 💙",
  },
  {
    q: "What am I expecting from you in 2027?",
    options: [
      { label: "A PS6", correct: false, reply: "Already got the PS5 from you. 🎮" },
      { label: "The DOOMBOX Xbox", correct: true },
      { label: "A second controller", correct: false, reply: "That's for 2026. Still waiting. 😏" },
      { label: "Nothing", correct: false, reply: "LIES. 😂" },
    ],
    win: "The DOOMBOX, 2027. Noted, right? 😌",
  },
  {
    q: "Last one. Will you stay with me forever?",
    options: [
      { label: "Yes, forever 💍", correct: true },
      { label: "No", correct: false, runaway: true, reply: "How did you even click that? 😳" },
    ],
    win: "Good. Because I wasn't going to let you go anyway. 🔒",
  },
];

/** Promises shown as "Life With Me" control centre */
export const promises = [
  { label: "Happiness", value: "Forever ON", detail: "I'll keep you happy. Every day. Forever." },
  { label: "Luxury Mode", value: "Enabled", detail: "I'll give you the luxury life you deserve, my queen." },
  { label: "Pampering", value: "Max", detail: "You take care of me like a baby. Now it's my turn too." },
  { label: "Loyalty", value: "100%", detail: "Only you. Always you. Nobody else even exists." },
];

/** PS5 + GTA 6 gift section (+ long distance) */
export const gift = {
  achievement: "Childhood dream: completed",
  thanks: [
    "This year, you gave me a PS5.",
    "…and GTA 6. 🎮",
    "Thank you for making my childhood dream come true.",
    "But the best thing I've ever unlocked is you.",
  ],
  distance: [
    "Miles between us, but you're always my Player 2.",
    "I miss you so much, Chellakutty. Every mission feels empty without you next to me.",
  ],
  outro: "Come home soon. The second controller is waiting for you… 🎮💙",
  outroJoke: "…at the store. Because you still have to buy it and gift it to me. Thank you in advance, darling. 😌",
};

/** ── ANNIVERSARY EDITION ─────────────────────────────────────── */
export const anniversary = {
  /** The day it all began (IST) */
  since: "2018-12-09T00:00:00+05:30",
  cake: {
    kicker: "Today is special",
    prompt: "Make a wish, Chellakutty… then blow out the candles 🕯️",
    micHint: "Blow into your phone's mic (or tap the button)",
    after: "8 years. Every single day with you is my favourite.",
  },
  stats: [
    { label: "heartbeats thinking about you", perMinute: 72 },
    { label: "good-night texts (at least)", perDay: 1 },
    { label: "times I said \"I love you\"", perDay: 6 },
  ],
  // One card per year together. Edit these lines with your real memories 💙
  chapters: [
    { year: "2018", emoji: "✨", title: "The beginning", body: "December 9th. The day my life quietly changed forever. I didn't know it yet, but I'd just met my person." },
    { year: "2019", emoji: "🌱", title: "Falling deeper", body: "Every call got longer. Every goodbye got harder. That's when I knew this was real." },
    { year: "2020", emoji: "📱", title: "Love on a screen", body: "The world stopped, but we didn't. Video calls, late nights, and you, always you." },
    { year: "2021", emoji: "🤞", title: "Promises", body: "We started planning a future together. And I've never been more sure of anything." },
    { year: "2022", emoji: "🛣️", title: "Miles don't matter", body: "Chennai to Kanyakumari. 900 km. Still the closest person to my heart." },
    { year: "2023", emoji: "🧸", title: "My safe place", body: "You took care of me like your baby. I stopped being scared of anything, because I had you." },
    { year: "2024", emoji: "🌊", title: "Through every wave", body: "Fights, makeups, tears, laughter. We came out stronger every single time." },
    { year: "2025", emoji: "🎮", title: "Dreams come true", body: "You gave me my childhood dream. But the real dream was always you." },
  ],
  coupons: [
    { icon: "🍕", title: "Your Favourite Food, Delivered", body: "Any craving, any day. I'll order it to your door in Chennai. No questions asked." },
    { icon: "🎬", title: "You Pick The Movie", body: "We watch it together on call. Any movie, zero complaints. Even the 3-hour ones." },
    { icon: "😴", title: "Stay On Call Till You Sleep", body: "I won't hang up until you fall asleep. Snoring allowed. 🥱" },
    { icon: "📞", title: "Good Morning Call", body: "I call you first, every morning, for a whole week." },
  ],
  wishes: [
    "To finally live in the same city 🏡",
    "To travel the world with you ✈️",
    "To make you laugh every single day 😄",
    "To grow old with you 👵👴",
    "To meet soon… very soon 💙",
  ],
  fireworks: {
    hint: "Tap anywhere to light up the sky 🎆",
    words: ["HAPPY", "8TH", "ANNIVERSARY"],
    final: "Here's to forever, my Chellakutty 💙",
  },
};

/** 🎶 Song dedication
 *  1. Put your own copy of the song at  public/music/flower-in-a-hurricane.mp3
 *  2. Put synced lyrics (LRC format) at public/music/flower-in-a-hurricane.lrc
 *     LRC lines look like:  [00:12.50] first line of the song
 *     (Lyrics sites / apps like Musixmatch can export LRC.)
 */
export const song = {
  dedication: "I'm dedicating this song to you, Chellakutty 🎶",
  title: "Flower in a Hurricane",
  artist: "Justice ft. Tame Impala, SZA & King Gizzard and the Lizard Wizard",
  file: "/music/flower-in-a-hurricane.mp3",
  lrc: "/music/flower-in-a-hurricane.lrc",
  note: "Every word of this song reminds me of you.",
};

/** Shown (word by word, timed across the song) when no .lrc lyrics file exists.
 *  "at" = position in the song from 0 (start) to 1 (end). */
export const loveNotes = [
  { at: 0.0, text: "Press play… and think of us 🎶" },
  { at: 0.04, text: "This song is playing, and all I can think about is you." },
  { at: 0.12, text: "8 years, Chellakutty. And you still give me butterflies." },
  { at: 0.2, text: "You're my calm in every storm." },
  { at: 0.28, text: "My flower in every hurricane. 🌸" },
  { at: 0.36, text: "900 km can't turn this volume down." },
  { at: 0.44, text: "Every call with you is my favourite song." },
  { at: 0.52, text: "You take care of me like I'm your baby…" },
  { at: 0.6, text: "…and I'll spend my whole life taking care of you." },
  { at: 0.68, text: "Those eyes. That smile. That voice. Mine. 💙" },
  { at: 0.76, text: "If I had to choose again, I'd choose you. Every time." },
  { at: 0.84, text: "Here's to 8 years… and forever more." },
  { at: 0.92, text: "Happy anniversary, my Chellakutty. I love you. 💍" },
];

/** Original meme cards shown beside the lyrics while the song plays */
export const memes = [
  { top: "Me waiting for your \"good morning\" text", art: "📱🥺⏳", bottom: "refreshing every 4 seconds" },
  { top: "Her: \"I'm not angry\"", art: "🙂➡️😤", bottom: "Also her, 3 seconds later" },
  { top: "900 km away and still asking", art: "🍛❓", bottom: "\"Did you eat?\"" },
  { top: "When she replies \"hmm\"", art: "😰📉", bottom: "my whole life flashing before my eyes" },
  { top: "Me after hearing her voice for 2 minutes", art: "🫠💙", bottom: "fully recharged, 100%" },
  { top: "Her taking care of me like a baby", art: "👩‍🍼🧔", bottom: "and I'm not complaining" },
  { top: "Us after 8 years", art: "👴💙👵", bottom: "still the cutest couple, sorry everyone" },
];

/** Two characters run toward each other: Chennai ↔ Kanyakumari */
export const meet = {
  her: { name: "Chellakutty", city: "Chennai" },
  me: { name: "Me", city: "Kanyakumari" },
  km: 900,
  lines: [
    "900 km between Chennai and Kanyakumari.",
    "Too far to hug. Never too far to love.",
    "Every call, every text, every \"good night\"… brings us a little closer.",
  ],
  final: "12 December 2026. 0 km. We finally met 💙",
  sub: "And I already can't wait for the next time, my Chellakutty.",
};

/** ── MADE ONLY FOR US ───────────────────────────────────────── */
export const madeForUs = {
  sky: {
    // Where & when you met (real star positions are computed for this)
    place: { name: "Chennai", lat: 13.0827, lon: 80.2707 },
    nights: [
      { label: "12 Dec 2026", iso: "2026-12-12T20:00:00+05:30" },
      { label: "13 Dec 2026", iso: "2026-12-13T20:00:00+05:30" },
    ],
    title: "Our sky",
    intro: "This is the real sky above Chennai on the nights we were finally together. Every star exactly where it was.",
    // Memories pinned to real stars (only shown if that star was above the horizon)
    memories: [
      { star: "Moon", text: "Even the moon came out to see us together." },
      { star: "Sirius", text: "The brightest star that night… still not as bright as your smile when you saw me." },
      { star: "Betelgeuse", text: "The first hug. 8 years of calls, and it was worth every single one." },
      { star: "Aldebaran", text: "Holding your hand and pretending it was normal. It wasn't. I was shaking." },
      { star: "Capella", text: "The way you looked at me. I'll never forget it." },
      { star: "Canopus", text: "The goodbye I didn't want to say. See you soon, not goodbye." },
      { star: "Rigel", text: "Every second with you felt like a whole year of missing you, paid back." },
    ],
    constellation: "Our constellation. Not in any book. Only in ours.",
  },
  smile: {
    title: "Smile for me",
    intro: "Your camera stays on your phone. Nothing is recorded or sent anywhere. I just want to see you smile.",
    unlocked: "That smile. That's my favourite thing in the whole world.",
    sub: "Keep smiling, Chellakutty. It looks perfect on you.",
  },
  heartbeat: {
    title: "Hold to feel my heartbeat",
    intro: "Press and hold the heart. Put your phone close.",
    during: ["Feel that?", "That's my heart…", "…and it beats faster every time I think of you.", "It's yours. It always was."],
  },
  globe: {
    title: "Us, in a snow globe",
    intro: "Tilt your phone. Shake it. Watch our little world sparkle.",
    secret: "Shake it all you want. My love for you never settles. 💙",
  },
  touch: {
    title: "Touch across 900 km",
    intro: "We're apart again. But hold your heart… and I'll hold mine.",
    waiting: "Waiting for my touch…",
    connected: "I'm holding too. Can you feel it?",
    done: "Even from 900 km away, I felt that. 💙",
  },
};

/** Xbox Series X 2027 "wishlist" section */
export const xbox = {
  kicker: "Next quest · Loading 2027",
  title: ["Next level:", "2027"],
  lines: [
    "No pressure, Chellakutty…",
    "but I'm expecting the DOOMBOX in 2027: the Avengers: Doomsday Xbox Series X. 😇",
    "There's only ONE in the world and it's won in a sweepstakes ending 31 December… so start entering, my love. 😏",
  ],
  wishlist: [
    { item: "PS5", done: true },
    { item: "GTA 6", done: true },
    { item: "Second controller (you know why 😏)", done: false },
    { item: "DOOMBOX · Doomsday edition · 2027", done: false },
  ],
  terms: "*Terms & conditions: gift must be delivered in person, with a hug. Shipping not accepted.",
};

/** The love letter revealed after all 3 games */
export const letter = {
  greeting: "My Chellakutty,",
  paragraphs: [
    "If you're reading this, it means you won every game. Of course you did. You already won the biggest one: my heart, completely, a long time ago.",
    "I don't know how to explain what you are to me. You're my girlfriend, my best friend, my safe place, and somehow, my second mother. The way you care for me, the way you scold me and then feed me, the way you look at me like I'm your baby… nobody has ever loved me like that.",
    "And your eyes, Chellakutty. I could write a hundred letters about your eyes and still not get it right. When you look at me, the whole world goes quiet.",
    "So here's my promise, written down so you can hold me to it: I will keep you happy, forever. I will work every single day to give you the luxury life you deserve. And on the days I mess up, I'll still be right here, loving you louder.",
    "You're my Bujjukutty, my Darling, my Boobie, my everything.",
  ],
  signoff: "Forever yours,",
  signature: "Your Baby 💙",
};

/** Eyes section: after the drawing, her real eyes are revealed */
export const eyesReal = {
  src: "/photos/her-eyes.jpg",
  cap: "The real ones. 💙",
  sub: "Still my favourite place in the whole world.",
};
