export const HIGHLIGHT = "Hustlify";

const S = "clamp(1rem, 2.2vw, 1.75rem)";
const M = "clamp(1.4rem, 3.4vw, 2.75rem)";
const L = "clamp(2.6rem, 7vw, 5.5rem)";
// Sized off screen height too, so the giant words always crop at the edges.
const GIANT = "max(30vw, 66vh)";

/**
 * One entry per cut. The order alternates dense and sparse compositions,
 * mixes serif, condensed, script and typewriter faces, and drops in red
 * highlights and red flash frames so the rhythm never settles.
 */
export const CARDS = [
  {
    center: { font: "archivo" },
    above: { text: "Find your path to louder growth", font: "playfair", size: S },
    left: { text: "Creative", font: "archivo", size: M, smear: true },
    right: { text: "Studio", font: "pinyon", size: L },
    copy: "below",
  },
  {
    center: { font: "caveat" },
    giantTop: { text: "GROW", font: "playfair", size: GIANT, blur: 1.5, smear: true },
    left: { text: "The", font: "pinyon", size: M },
    right: { text: "– Kit", font: "archivo", size: S },
    below: { text: "Strategy  ·  Brand  ·  Leads", font: "anton", size: S, tracking: "0.08em" },
    giantBottom: { text: "LOUD", font: "abril", size: GIANT, blur: 2, smear: true },
  },
  {
    center: { font: "playfair", italic: true },
    whip: true,
    left: { text: "Momentum", font: "abril", size: L },
    right: { text: "MARKETING", font: "bebas", size: M, tracking: "0.06em", red: true },
    above: { text: "Kerala's", font: "pinyon", size: M },
    copy: "both",
  },
  {
    center: { font: "bebas", upper: true },
    invert: true,
    left: { text: "BUILD", font: "anton", size: M, smear: true },
    right: { text: "Brands", font: "instrument", size: M, italic: true },
    above: { text: "Ideas", font: "instrument", size: S },
    below: { text: "Handmade", font: "pinyon", size: M },
  },
  {
    center: { font: "typewriter" },
    above: { text: "Campaigns that move people to act", font: "typewriter", size: S },
    left: { text: "Launch", font: "instrument", size: M },
    right: { text: "Daily", font: "caveat", size: M, red: true },
    copy: "below",
  },
  {
    center: { font: "anton", upper: true },
    highlight: "red",
    giantTop: { text: "SCALE", font: "instrument", size: GIANT, blur: 1.2, smear: true },
    left: { text: "My brand", font: "pinyon", size: M },
    right: { text: "UP", font: "archivo", size: S },
    giantBottom: { text: "FAST", font: "playfair", size: GIANT, blur: 1.8, smear: true },
  },
  {
    center: { font: "instrument", italic: true },
    whip: true,
    left: { text: "Unique", font: "playfair", size: S },
    right: { text: "Creator", font: "playfair", size: M },
    below: { text: "Elegant Growth", font: "abril", size: M },
    above: { text: "Strategy", font: "pinyon", size: L, smear: true, red: true },
  },
  {
    center: { font: "playfair", italic: true },
    giantTop: { text: "BOLD", font: "anton", size: GIANT, blur: 2.2, smear: true, red: true },
    left: { text: "Stay", font: "instrument", size: M },
    right: { text: "Hungry", font: "caveat", size: M },
  },
  {
    center: { font: "abril" },
    left: { text: "Modern", font: "archivo", size: M, smear: true },
    right: { text: "Fact", font: "abril", size: L, red: true },
    above: { text: "Sign", font: "pinyon", size: M },
    below: { text: "Find your style in motion", font: "playfair", size: S },
    copy: "left",
  },
  {
    center: { font: "archivo", upper: true },
    whip: true,
    giantTop: { text: "HUSTLE", font: "abril", size: GIANT, blur: 1.4, smear: true },
    left: { text: "Leads", font: "instrument", size: M },
    right: { text: "Converted", font: "caveat", size: M },
  },
  {
    center: { font: "archivo", upper: true },
    invert: true,
    left: { text: "Ideas", font: "pinyon", size: M },
    right: { text: "IN MOTION", font: "bebas", size: M, tracking: "0.06em" },
    below: { text: "Strategy  ·  Story  ·  Scale", font: "typewriter", size: S },
  },
  {
    center: { font: "pinyon" },
    highlight: "red",
    left: { text: "Inspire", font: "playfair", size: L, italic: true },
    right: { text: "MINDSET", font: "archivo", size: M },
    below: { text: "ANIMATE  TITLES", font: "bebas", size: S, tracking: "0.1em" },
    copy: "right",
  },
  {
    center: { font: "typewriter" },
    above: { text: "Every brand has a story", font: "playfair", size: S, italic: true },
    left: { text: "Tell it", font: "abril", size: M },
    right: { text: "LOUDER", font: "anton", size: M, red: true, smear: true },
    copy: "both",
  },
  {
    center: { font: "caveat" },
    giantTop: { text: "LEADS", font: "bebas", size: GIANT, blur: 1.6, smear: true },
    left: { text: "More", font: "instrument", size: M, italic: true },
    right: { text: "Sales", font: "playfair", size: M },
    giantBottom: { text: "SALES", font: "abril", size: GIANT, blur: 2, smear: true, red: true },
  },
  {
    center: { font: "anton", upper: true },
    whip: true,
    left: { text: "Create", font: "instrument", size: M, italic: true },
    right: { text: "Convert", font: "archivo", size: M },
    below: { text: "Repeat", font: "pinyon", size: L, red: true },
  },
  {
    center: { font: "abril" },
    highlight: "red",
    left: { text: "Ready?", font: "playfair", size: M },
    right: { text: "Let's go", font: "caveat", size: M },
    above: { text: "Here we go", font: "typewriter", size: S },
  },
];

/** The composition the preloader settles on before it fades away. */
export const FINAL_CARD = {
  center: { font: "archivo" },
  above: { text: "Marketing that hustles", font: "playfair", size: S, italic: true },
  left: { text: "Welcome to", font: "pinyon", size: M },
  right: { text: "Studio", font: "instrument", size: M, italic: true, red: true },
};

/**
 * Milliseconds each cut stays on screen: one per card. Starts at a steady
 * ~10-frame beat and tightens to ~3 frames, the accelerating feel of the edit.
 */
export const CUT_DURATIONS = [
  320, 290, 260, 240, 220, 200, 190, 180, 170, 160, 150, 140, 130, 120, 110, 100,
];

/** How long the final card holds before the screen fades. */
export const FINAL_HOLD = 1100;

/** Duration of the blur-fade exit. Keep in sync with preloader.module.css. */
export const EXIT_DURATION = 900;
