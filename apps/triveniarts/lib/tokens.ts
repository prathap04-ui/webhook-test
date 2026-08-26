/**
 * Triveni Arts — shared design tokens (royal ivory theme)
 * --------------------------------------------------------
 * Palette moves away from foundry-dark to a temple-inspired royal
 * palette: ivory stone ground, deep maroon (kumkum / temple sanctum),
 * and temple gold — the colors of a South Indian gopuram and sanctum
 * interior, not a generic "royal purple" default.
 */

export const colors = {
  ground: "#FBF8F2", // warm ivory stone, page background
  groundRaised: "#F4EEE1", // raised panels / alternate section bg
  ink: "#2A1E17", // primary text — warm near-black, not pure black
  inkMuted: "#6B5A4A", // secondary text
  maroon: "#5C1A1B", // deep sanctum maroon — structural, headings
  maroonDeep: "#3D1012", // darkest maroon, footer / high contrast band
  gold: "#B8862E", // temple gold — borders, structure
  goldBright: "#D4AF37", // bright gold — accents, active state
} as const;

export const fonts = {
  display: "var(--font-fraunces, 'Fraunces', serif)",
  body: "var(--font-inter, 'Inter', sans-serif)",
} as const;

/* ------------------------------------------------------------------ */
/* Hero rotation — deities shown one by one in the sanctum niche.      */
/* Craft-only captions: no price, size, or weight, per direction.      */
/* ------------------------------------------------------------------ */

export type HeroIdol = {
  id: string;
  deity: string;
  epithet: string;
  image: string;
};

export const heroIdols: HeroIdol[] = [
  { id: "nataraja", deity: "Nataraja", epithet: "The cosmic dance of creation", image: "/images/idols/nataraja-12.png" },
  { id: "ganapati", deity: "Ganapati", epithet: "First invoked, first blessed", image: "/images/idols/ganapati-8.png" },
  { id: "krishna", deity: "Venugopala", epithet: "The flute that stills the mind", image: "/images/idols/krishna-18.png" },
  { id: "devi", deity: "Rajarajeshwari", epithet: "The mother who holds all forms", image: "/images/idols/devi-24.png" },
];

/* ------------------------------------------------------------------ */
/* Craft gallery — grouped by devotional/creative theme, not by size   */
/* or category. Captions describe feeling and form, not specs.         */
/* ------------------------------------------------------------------ */

export type CraftPiece = {
  id: string;
  deity: string;
  line: string;
  image: string;
};

export const craftGallery: CraftPiece[] = [
  { id: "nataraja-2", deity: "Nataraja", line: "Balance held mid-motion", image: "/images/idols/nataraja-12.png" },
  { id: "ganapati-2", deity: "Ganapati", line: "Stillness before any beginning", image: "/images/idols/ganapati-8.png" },
  { id: "krishna-2", deity: "Krishna", line: "A melody cast in metal", image: "/images/idols/krishna-18.png" },
  { id: "devi-2", deity: "Devi", line: "Grace, unhurried and certain", image: "/images/idols/devi-24.png" },
  { id: "hanuman-2", deity: "Hanuman", line: "Devotion given a form", image: "/images/idols/hanuman-print-6.png" },
  { id: "lakshmi-2", deity: "Lakshmi", line: "Abundance, quietly offered", image: "/images/idols/lakshmi-print-10.png" },
];