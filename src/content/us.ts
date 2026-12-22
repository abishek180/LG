/**
 * Copy for the matvoyce-style "Just us" page and the "Our wall" page.
 * Every line is a placeholder you can rewrite freely.
 */

/** Horizontal strip on Just us: moments from 12 December I keep replaying */
export const littleThings = [
  { id: "m1", name: "Moment 01", photo: "/photos/selfie-mall.jpg", stat: "0 km", teaser: "The first second I saw you, eight years of 900 km just… disappeared.", cards: ["🚆", "📍", "😳", "💙"], bg: "#1f3cff", ink: "#eef4ff" },
  { id: "m2", name: "Moment 02", photo: "/photos/mirror.jpg", stat: "Wow", teaser: "Seeing you in real life, I just kept looking at you, admiring how beautiful you are.", cards: ["😍", "✨", "👀", "💛"], bg: "#f5c56b", ink: "#040a2c" },
  { id: "m3", name: "Moment 03", photo: "/photos/selfie-store.jpg", stat: "Hands", teaser: "Holding your hand and walking next to you. I didn’t want that walk to ever end.", cards: ["🤝", "🚶‍♂️", "🚶‍♀️", "💙"], bg: "#ff8fb8", ink: "#040a2c" },
  { id: "m4", name: "Moment 04", stat: "Real", teaser: "Hearing your voice without a phone in between. It sounds even better in person.", cards: ["🎙️", "👂", "✨", "💫"], bg: "#7cc4ff", ink: "#040a2c" },
  { id: "m5", name: "Moment 05", stat: "Again", teaser: "Already counting the days until I get to do all of it again.", cards: ["📅", "⏳", "🤞", "🫶"], bg: "#0a1a5c", ink: "#ffe6ad" },
];

/** Section headers that frame each interactive experience */
export const frames = {
  "our-sky": { n: "01", title: "Our sky", kicker: "12 & 13 Dec 2026 · Chennai · 8 PM" },
  smile: { n: "02", title: "Say cheese", kicker: "Smile to unlock · camera stays on your phone" },
  heartbeat: { n: "03", title: "Feel this", kicker: "Press & hold" },
  "snow-globe": { n: "04", title: "Shake it", kicker: "Tilt your phone" },
  touch: { n: "05", title: "900 km", kicker: "Touch across" },
};

/**
 * "About her" paragraph. Plain strings render grey and darken as she scrolls;
 * objects render as bold black italic with a little sticker.
 */
export type AboutBit = string | { b: string; s?: string };
export const aboutHer: AboutBit[][] = [
  ["She specialises in", { b: "roasting me daily", s: "🔥" }, "and is known for her", { b: "sarcastic sad face", s: "🥺" }, "the signature move that wins every argument, followed by", { b: "that all-teeth grin.", s: "😁" }],
  ["Her smile boosts", { b: "my whole day", s: "☀️" }, "and her eyes have been seen", { b: "ruining me", s: "👀" }, "on video calls, voice notes & late-night chats", { b: "since 2018.", s: "💙" }],
];

/** "SINCE 2018!" rolling letters */
export const since = { lines: ["Since", "2018!"], caption: "Our story, every day since 9 December 2018 💙" };

/** "What she does to me" stacked list */
export const doesToMe = {
  kicker: "What she does to me",
  lines: [
    { t: "Makes me smile", s: "😊" },
    { t: "Owns my heart", s: "💙" },
    { t: "Steals my food", s: "🍕" },
    { t: "Calms my mind", s: "🌙" },
    { t: "Ignores my calls", s: "📵" },
    { t: "Loves me anyway", s: "🫶" },
  ],
};

/** Love slot machine: reasons ↔ date ideas */
export const slot = {
  title: "Love slot machine",
  hint: "Scroll (or tap SPIN) to match a reason with a date",
  reasons: [
    "Your laugh",
    "Your eyes",
    "Your patience",
    "Your voice notes",
    "How you say my name",
    "Your angry face",
    "Your hugs",
    "Your good-morning texts",
    "How you care for me",
    "Your silly dance",
  ],
  dates: [
    "Marina beach walk",
    "Movie on call",
    "Midnight biryani",
    "Sunset at Kanyakumari",
    "Long drive",
    "Coffee date",
    "Stargazing call",
    "Temple visit",
    "Street-food crawl",
    "Lazy Sunday call",
  ],
  icons: ["😂", "👀", "🧘", "🎙️", "🥹", "😤", "🤗", "☀️", "💗", "💃"],
};

/** "Things we survived": logo-style word grid */
export const survived = {
  kicker: "Things we survived together",
  items: ["900 KM", "Bad network", "Low battery", "Missed calls", "Late replies", "Overthinking", "Long nights", "Goodbyes", "Train tickets", "My jokes", "Our fights", "8 years"],
};

export const kiss = { small: "Always open for hugs & kisses", big: "Send a kiss", burst: ["😘", "💋", "💙", "💛"] };

export const footer = {
  logoTop: "Made only",
  logo: "FOR US",
  badge: "2018 · SINCE 2018 · ",
  places: ["Chennai", "Kanyakumari", "0 km (12.12.26)"],
};

// ─────────────────────────────────────────────────────────────
// Our wall (drag-around wall of posters, notes and inside jokes)
// ─────────────────────────────────────────────────────────────
export type WallNote = { kind: "note" | "word" | "emoji"; text: string; sub?: string; bg: string; ink: string };

export const wallNotes: WallNote[] = [
  { kind: "word", text: "MINE", bg: "#1f3cff", ink: "#ffe6ad" },
  { kind: "note", text: "You're my favourite notification", bg: "#ffe6ad", ink: "#040a2c" },
  { kind: "emoji", text: "🫶", sub: "900 km", bg: "#7cc4ff", ink: "#040a2c" },
  { kind: "word", text: "BUJJU", bg: "#ff8fb8", ink: "#040a2c" },
  { kind: "note", text: "Reply faster, Chellakutty 😤", bg: "#eef4ff", ink: "#1f3cff" },
  { kind: "emoji", text: "🍕", sub: "Food delivered", bg: "#f5c56b", ink: "#040a2c" },
  { kind: "word", text: "12.12", bg: "#040a2c", ink: "#f5c56b" },
  { kind: "note", text: "Player 2 forever (buy the controller)", bg: "#dbeaff", ink: "#040a2c" },
  { kind: "emoji", text: "👀", sub: "Those eyes", bg: "#0a1a5c", ink: "#ffe6ad" },
  { kind: "word", text: "HMM", bg: "#a9b4ff", ink: "#040a2c" },
  { kind: "note", text: "Good morning, my baby ☀️", bg: "#fff4dc", ink: "#1f3cff" },
  { kind: "emoji", text: "📞", sub: "Stay on call", bg: "#3d8bff", ink: "#eef4ff" },
  { kind: "word", text: "DARLING", bg: "#f5c56b", ink: "#1f3cff" },
  { kind: "note", text: "Our first hug: worth 8 years of waiting", bg: "#ffc2d9", ink: "#040a2c" },
  { kind: "emoji", text: "🌙", sub: "Late-night calls", bg: "#040a2c", ink: "#dbeaff" },
  { kind: "word", text: "2018", bg: "#7cc4ff", ink: "#040a2c" },
  { kind: "note", text: "You + me = ∞", bg: "#1f3cff", ink: "#eef4ff" },
  { kind: "emoji", text: "🧥", sub: "Hoodie thief", bg: "#ffe6ad", ink: "#040a2c" },
];

// ─────────────────────────────────────────────────────────────
// Our real photos (12 Dec 2026, Chennai) and her Hot Wheels gift
// ─────────────────────────────────────────────────────────────
export type Photo = { src: string; caption: string; sticker: string; pos?: string };
export const photos: Photo[] = [
  { src: "/photos/selfie-store.jpg", caption: "Twinning without planning 🖤🤍", sticker: "📸", pos: "50% 30%" },
  { src: "/photos/mirror.jpg", caption: "Our first mirror selfie", sticker: "🪞", pos: "50% 35%" },
  { src: "/photos/selfie-mall.jpg", caption: "12.12.2026 · 0 km", sticker: "💙", pos: "50% 30%" },
  { src: "/photos/hotwheels.jpg", caption: "She bought me Hot Wheels F1 🏎️ (best gift ever)", sticker: "🏁", pos: "50% 45%" },
];

export const photoStack = {
  kicker: "12 December 2026 · Chennai",
  title: ["Proof", "we met"] as [string, string],
};

export const hotWheels = {
  kicker: "Pit stop",
  title: ["She got me", "Hot Wheels"] as [string, string],
  lines: [
    "Five Formula 1 cars. One very happy boy. 🏎️",
    "Thank you for remembering the little kid in me, Chellakutty.",
    "I'm not opening the box. Ever. It's a museum piece now.",
  ],
};

/** Extra memories that only live on Our wall (plus all of `photos` above) */
export const wallPhotos: Photo[] = [
  ...photos,
  { src: "/photos/icecream-1.jpg", caption: "Ice cream date 🍦", sticker: "🍦", pos: "50% 30%" },
  { src: "/photos/metro.jpg", caption: "Metro selfie, way back when 🚇", sticker: "🚇", pos: "50% 35%" },
  { src: "/photos/spider-cases.jpg", caption: "Matching cases: Miles & Gwen 🕷️", sticker: "🕸️", pos: "50% 50%" },
  { src: "/photos/icecream-2.jpg", caption: "One more, because you looked cute 🙈", sticker: "📸", pos: "50% 30%" },
  { src: "/photos/mirror-2.jpg", caption: "Mirror selfie, take two 🪞", sticker: "🪞", pos: "50% 35%" },
  { src: "/photos/selfie-sunny.jpg", caption: "That smile. Brighter than the mall lights ✨", sticker: "☀️", pos: "60% 35%" },
  { src: "/photos/metro-2.jpg", caption: "Metro selfie, round two 🚇", sticker: "🚇", pos: "50% 30%" },
  { src: "/photos/mirror-masks.jpg", caption: "Masked up, still twinning 😷🖤", sticker: "😷", pos: "50% 35%" },
  { src: "/photos/festive.jpg", caption: "You in that green & gold dress 😍", sticker: "💚", pos: "55% 30%" },
  { src: "/photos/videocall-collage.jpg", caption: "Video-call screenshots I saved forever 📱", sticker: "📱", pos: "50% 45%" },
];
