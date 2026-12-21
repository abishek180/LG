/**
 * Labels for the matvoyce-style home chrome (dividers, chapter index).
 * The love-story content itself lives in love.ts and is untouched.
 */
/** Horizontal strip on Home: tiny things she does that I notice (read slowly) */
export const homeIndex = {
  kicker: "Read slowly",
  title: ["Little things", "I notice"] as [string, string],
  items: [
    { id: "n1", name: "Thing 01", stat: "Hmm", teaser: "The way you say “hmm” and somehow mean twelve different things.", cards: ["😶", "🤔", "🙄", "😌"], bg: "#a9b4ff", ink: "#040a2c" },
    { id: "n2", name: "Thing 02", stat: "6:00", teaser: "Your good-morning text. My favourite alarm in the whole world.", cards: ["☀️", "📱", "💌", "😴"], bg: "#f5c56b", ink: "#040a2c" },
    { id: "n3", name: "Thing 03", stat: "Blink", teaser: "How your eyes go slow and sleepy on video calls, and you still say “I’m not sleepy”.", cards: ["👀", "🥱", "🌙", "💤"], bg: "#0a1a5c", ink: "#ffe6ad" },
    { id: "n4", name: "Thing 04", stat: "Tsk", teaser: "That little “tsk” when I say something stupid. I say stupid things just to hear it.", cards: ["😤", "🙈", "😂", "💙"], bg: "#ff8fb8", ink: "#040a2c" },
    { id: "n5", name: "Thing 05", stat: "Hair", teaser: "When you tuck your hair behind your ear right before you smile.", cards: ["💁‍♀️", "✨", "😊", "🌸"], bg: "#7cc4ff", ink: "#040a2c" },
    { id: "n6", name: "Thing 06", stat: "Baby", teaser: "How you call me “baby” like it’s the most normal word in the world.", cards: ["🧸", "🍼", "🥹", "💙"], bg: "#ffe6ad", ink: "#1f3cff" },
    { id: "n7", name: "Thing 07", stat: "Shh", teaser: "When you fall asleep mid-call and I stay on, just listening to you breathe.", cards: ["📞", "🌙", "😴", "🤫"], bg: "#040a2c", ink: "#f5c56b" },
    { id: "n8", name: "Thing 08", stat: "Mine", teaser: "And how, after eight years, you still choose me. Every single day.", cards: ["💍", "🫶", "♾️", "💙"], bg: "#1f3cff", ink: "#eef4ff" },
  ],
};

export const homeDividers = {
  names: { n: "01", label: "Official records", lines: ["Her", "names"], stickers: ["🪪", "💙", "🥰"] },
  reasons: { n: "02", label: "The evidence", lines: ["Why", "you"], stickers: ["🔍", "💘", "✨"] },
  eyes: { n: "03", label: "Hypnotised", lines: ["Those", "eyes"], stickers: ["👀", "🌌", "💫"] },
  games: { n: "04", label: "Win my heart", lines: ["Game", "time"], stickers: ["🎮", "🧩", "🏆"] },
  promises: { n: "05", label: "Pinky swear", lines: ["Forever", "& ever"], stickers: ["🤞", "💍", "🏡"] },
  player2: { n: "06", label: "Childhood dream", lines: ["Player", "two"], stickers: ["🎮", "🕹️", "😏"] },
  letter: { n: "07", label: "Read slowly", lines: ["Dear", "you"], stickers: ["💌", "✍️", "💙"] },
  meet: { n: "08", label: "Chennai ↔ Kanyakumari", lines: ["900 →", "0 km"], stickers: ["🚆", "📍", "🫂"] },
};

export const daysCounter = { kicker: "Days of loving you", sub: "since 9 December 2018 · and counting", sticker: "♾️" };

/** Fun status lines shown while the home page loads */
export const loaderPhrases = [
  "Collecting butterflies…",
  "Polishing her eyes ✨",
  "Counting reasons (stopped at ∞)",
  "Charging the PS5 🎮",
  "Hiding the second controller 😏",
  "Wrapping up all my love…",
  "Almost ready, Chellakutty 💙",
];
