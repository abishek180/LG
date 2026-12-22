/**
 * Every page of the site. Add a new occasion here (and a folder under
 * src/app/(occasions)/) and it shows up in the menu automatically.
 */
export type SitePage = {
  href: string;
  label: string;
  sticker: string;
  caption: string;
  /** ISO time the page opens; before that it shows a countdown */
  unlocks?: string;
};

/**
 * Preview switch: true opens every locked page right now (Christmas) so you can
 * check it. Set back to false to lock it again until its date.
 */
export const PREVIEW_LOCKED_PAGES = false;

export const pages: SitePage[] = [
  { href: "/", label: "Home", sticker: "💙", caption: "Where it all starts" },
  { href: "/anniversary", label: "Anniversary", sticker: "💍", caption: "9 Dec · our anniversary" },
  { href: "/us", label: "Just us", sticker: "🫶", caption: "12 Dec · Chennai · 0 km" },
  { href: "/wall", label: "Our wall", sticker: "📌", caption: "Drag it around" },
  { href: "/christmas", label: "Christmas", sticker: "🎄", caption: "25 Dec", unlocks: "2026-12-25T00:00:00+05:30" },
];

export const pageByHref = (href: string) => pages.find((p) => p.href === href);
export const nextPage = (href: string) => pages[(pages.findIndex((p) => p.href === href) + 1) % pages.length];

/** Hero copy for each occasion page (matvoyce-style split title + flying card) */
export const occasionHero = {
  anniversary: {
    words: ["Happy", "{years} years"],
    left: ["Since 9 December 2018", "Chennai ↔ Kanyakumari"],
    right: ["The anniversary edition", "Made only for Chellakutty"],
    frameKicker: "Happy {ordinal} anniversary",
    frameTitle: ["{years} years", "of us"],
  },
  us: {
    words: ["Only", "us two"],
    left: ["12 December 2026", "Chennai · 0 km"],
    right: ["Things no one else gets", "Interactive · best on a phone"],
    frameKicker: "Made only for us",
    frameTitle: ["Our sky,", "our secrets"],
  },
  christmas: {
    words: ["Merry", "Xmas"],
    left: ["25 December 2026", "From me, with love"],
    right: ["The Christmas edition", "For my Bujjukutty"],
    frameKicker: "Merry Christmas, Chellakutty",
    frameTitle: ["It's snowing", "for you"],
  },
};

/** Big echo-type dividers between sections */
export const dividers = {
  anniversary: {
    wish: { n: "01", label: "Make a wish", lines: ["Blow", "it out"], stickers: ["🎂", "🕯️", "✨"] },
    time: { n: "02", label: "Our chapters", lines: ["Time", "flies"], stickers: ["⏳", "📸", "💙"] },
    gifts: { n: "03", label: "Little gifts", lines: ["Redeem", "me"], stickers: ["🎟️", "🍕", "📞"] },
    song: { n: "04", label: "Our song", lines: ["Press", "play"], stickers: ["🎶", "🌸", "🌀"] },
  },
  us: {
    smile: { n: "02", label: "Smile to unlock", lines: ["Say", "cheese"], stickers: ["😊", "📷", "💛"] },
    beat: { n: "03", label: "Heartbeat", lines: ["Feel", "this"], stickers: ["💗", "🩺", "💓"] },
    touch: { n: "05", label: "Touch across", lines: ["900", "km"], stickers: ["🫶", "📍", "🚆"] },
  },
  christmas: {
    gifts: { n: "02", label: "Twelve gifts", lines: ["Unwrap", "me"], stickers: ["🎁", "🎀", "✨"] },
    tree: { n: "03", label: "Our first tree", lines: ["Deck", "the tree"], stickers: ["🎄", "⭐", "🔔"] },
    letter: { n: "04", label: "A letter", lines: ["Dear", "Santa"], stickers: ["💌", "🦌", "❄️"] },
  },
};

export const marquees = {
  anniversary: ["Happy anniversary", "Chellakutty", "9.12.2018", "8 years", "Bujjukutty", "Forever"],
  us: ["Made only for us", "12.12.2026", "Chennai", "0 km", "Darling"],
  christmas: ["Merry Christmas", "Chellakutty", "25.12.2026", "Ho ho ho", "Bujjukutty", "Let it snow"],
};

// ─────────────────────────────────────────────────────────────────────
// Christmas (edit freely; every line is a placeholder you can rewrite)
// ─────────────────────────────────────────────────────────────────────
export const christmas = {
  lock: {
    kicker: "The Christmas page",
    title: ["Not yet,", "Chellakutty 😤"],
    sub: "No peeking before Christmas morning. Santa (me) is still wrapping things.",
    shakes: [
      "Hey! No shaking the gift 😤",
      "Stop it, Bujjukutty 😂",
      "Santa is watching you 👀",
      "Okay fine… still no.",
      "Patience, darling. It's worth it 💙",
      "You're cute when you're impatient 🙈",
    ],
  },
  night: {
    kicker: "Chennai, Christmas Eve",
    title: "It never snows in Chennai…",
    sub: "…so I made it snow, just for you. Move around (or tap) to stir the snow.",
  },
  gifts: [
    { icon: "🤗", title: "Unlimited hugs", note: "A coupon with no expiry. Redeem at our next meet. All of them." },
    { icon: "🍕", title: "Christmas dinner", note: "You pick it, I order it to your door. No arguments." },
    { icon: "📞", title: "The sleepy call", note: "Tonight I stay on call till you fall asleep. Snoring allowed." },
    { icon: "💌", title: "Fact", note: "You're still my favourite notification. Every single time." },
    { icon: "👀", title: "Those eyes", note: "Your eyes are still my favourite place in the whole world." },
    { icon: "🎮", title: "Player 2", note: "Player 2 forever. (Still waiting for that second controller 😏)" },
    { icon: "🌙", title: "900 km → 9 cm", note: "Every night the distance shrinks the moment I hear your voice." },
    { icon: "😤", title: "Free win card", note: "One 'you're right, I'm sorry' card. Use it wisely, Chellakutty." },
    { icon: "✨", title: "12.12.2026", note: "The day I finally held you. My favourite day of the year." },
    { icon: "🧸", title: "Baby rights", note: "Lifetime permission to treat me like your baby. (You already do 🙈)" },
    { icon: "🎬", title: "Movie night", note: "Movie on call. Your pick. I won't complain. Probably." },
    { icon: "💙", title: "The real gift", note: "Me. Forever. No returns, no exchange, no warranty void." },
  ],
  giftsDone: "You unwrapped all twelve… but the best gift this year is still you 💙",
  tree: {
    intro: "Our first Christmas tree together. Pick an ornament and tap the tree to hang it.",
    goal: 10,
    done: "Our first tree together 🎄 900 km apart, but decorated by both of us.",
  },
  letter: {
    greeting: "Dear Santa,",
    paragraphs: [
      "I don't want anything under a tree this year. I already got my gift on 12 December, when a girl from Chennai finally ran into my arms.",
      "But if you're taking requests: keep her smiling. Keep her warm on cold nights. And please make the distance shorter every single year.",
      "She's been very, very good. (Mostly. She still hasn't bought me that second controller.)",
    ],
    signoff: "Merry Christmas, my Chellakutty.",
    signature: "Your Baby 💙",
  },
  /** last present: a diamond ring that slides onto her hand */
  present: {
    hint: "One last present… scroll to open 🎁",
    reveal: "For you, my love 💍",
    revealSub: "Every sparkle of it is yours.",
    onHand: "Perfect fit. Just like us.",
    onHandSub: "One day, this one will be real. 💙",
  },
  /** gold shower (because she asked for gold 😏) */
  gold: {
    kicker: "You asked for gold…",
    title: ["Gold", "for my girl"],
    sub: "Grab them, throw them, stack them. They're all yours. (The real ones are coming 😉)",
    more: "More gold ✨",
  },
};
