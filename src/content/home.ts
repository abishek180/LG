/**
 * Labels for the matvoyce-style home chrome (dividers, chapter index).
 * The love-story content itself lives in love.ts and is untouched.
 */
/** Horizontal strip on Home: tiny things she does that I notice (read slowly) */
export const homeIndex = {
  kicker: "Read slowly",
  title: ["Little things", "I notice"] as [string, string],
  items: [
    { id: "n1", name: "Thing 01", stat: "Gn 😘", teaser: "Our late-night video calls, when you say goodnight and send me flying kisses. I could watch that forever.", cards: ["🌙", "😘", "📱", "💋"], bg: "#0a1a5c", ink: "#ffe6ad" },
    { id: "n2", name: "Thing 02", stat: "Roast", teaser: "The way you tease me and roast me every single day. And honestly? I enjoy every second of it.", cards: ["🔥", "😂", "🙄", "😏"], bg: "#f5c56b", ink: "#040a2c" },
    { id: "n3", name: "Thing 03", stat: "🥺", teaser: "That sarcastic sad face you make in the middle of a conversation. Your signature move. It wins you every situation.", cards: ["🥺", "😔", "🏆", "😌"], bg: "#a9b4ff", ink: "#040a2c" },
    { id: "n4", name: "Thing 04", stat: "Grin", teaser: "And right after you win, that sarcastic smile with all your teeth showing. I love that smile so much.", cards: ["😁", "😏", "✨", "💙"], bg: "#ff8fb8", ink: "#040a2c" },
    { id: "n5", name: "Thing 05", stat: "Baby", teaser: "How you call me “baby” like it’s the most normal word in the world.", cards: ["🧸", "🍼", "🥹", "💙"], bg: "#ffe6ad", ink: "#1f3cff" },
    { id: "n6", name: "Thing 06", stat: "Mine", teaser: "And how, after eight years, you still choose me. Every single day.", cards: ["💍", "🫶", "♾️", "💙"], bg: "#1f3cff", ink: "#eef4ff" },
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

export const daysCounter = { kicker: "Days of loving you", sub: "since 9 December 2018 · and counting", sticker: "♾️", units: ["Hours", "Minutes", "Seconds"] };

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

/** "She can do it all": her talents, one card per scroll step (edit freely) */
export const talents = {
  divider: { n: "★", label: "Her superpowers", lines: ["She can", "do it all"], stickers: ["🍳", "🧶", "🎤"] },
  kicker: "Her superpowers",
  items: [
    { key: "cook", word: "Cook", emoji: "🍳", title: "Cooks like magic", line: "One bite of your food and every restaurant in Chennai is cancelled.", stat: "5★ chef", bg: "#ffe6ad" },
    { key: "crochet", word: "Crochet", emoji: "🧶", title: "Makes yarn fall in love", line: "Hook, loop, pull… and something adorable appears. The same way you made me fall for you.", stat: "∞ loops", bg: "#ffc2d9" },
    { key: "dance", word: "Dance", emoji: "💃", title: "Dances like a dream", line: "When you dance, the whole room forgets to breathe. Me first.", stat: "Every beat", bg: "#a9b4ff" },
    { key: "sing", word: "Sing", emoji: "🎤", title: "Sings like an angel", line: "Your voice notes are my favourite playlist. On repeat. Forever.", stat: "No. 1 hit", bg: "#7cc4ff" },
    { key: "genius", word: "Genius", emoji: "🧠", title: "Smartest girl I know", line: "You solve things before I even understand the question. I just nod and look proud.", stat: "IQ ∞", bg: "#dbeaff" },
    { key: "hustle", word: "Hustle", emoji: "💪", title: "Works so, so hard", line: "You never give up. Not on your dreams, not on anything, not on us.", stat: "24/7", bg: "#f5c56b" },
  ],
  finale: {
    small: "Six talents. One girl. Zero chill from me.",
    big: ["So proud", "of you"],
    name: "Chellakutty",
    medal: ["World's", "best", "girl"],
  },
};

/** Last section on Home: a "thank you" receipt that prints as she scrolls */
export const thankYou = {
  kicker: "Last but not least",
  store: "Chellakutty's Love Store",
  receiptNo: "Receipt #0912 · since 9.12.2018",
  items: [
    { icon: "🤗", label: "Taking care of me", value: "always" },
    { icon: "🫂", label: "Being there at my lowest", value: "priceless" },
    { icon: "🧒", label: "Fulfilling my childhood dreams", value: "✓ done" },
    { icon: "🏎️", label: "Helping me collect Hot Wheels", value: "5 & counting" },
    { icon: "🎮", label: "The PlayStation", value: "✓ + GTA 6" },
    { icon: "😊", label: "Making me this happy", value: "every day" },
  ],
  total: ["Total", "Everything"],
  due: "Balance due: a lifetime of hugs. I'll keep paying forever.",
  stamp: "Thank you",
  outro: "For everything, Chellakutty. Always. 💙",
};
