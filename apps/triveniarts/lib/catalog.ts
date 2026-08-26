/**
 * Triveni Arts — product catalog data
 * ------------------------------------
 * Full specs live here (weight, height, price, material) since the
 * products list/detail pages are commerce surfaces, unlike the
 * devotional landing page which deliberately omits this information.
 */

export type Product = {
  id: string;
  slug: string;
  name: string;
  deity: string;
  category: "bronze" | "printed" | "pooja";
  description: string;
  heightIn: number;
  weightKg: number;
  price: number;
  image: string;
};

export const products: Product[] = [
  // ---------------- Bronze idols ----------------
  {
    id: "b1",
    slug: "nataraja-cosmic-dancer-12",
    name: "Nataraja, Cosmic Dancer",
    deity: "Shiva",
    category: "bronze",
    description:
      "Cast in the traditional lost-wax method, this Nataraja captures Shiva mid-dance within the ring of cosmic fire — one raised foot signifying release, one hand raised in reassurance. Hand-finished with a deep bronze patina.",
    heightIn: 12,
    weightKg: 3.2,
    price: 18500,
    image: "/images/idols/nataraja-12.png",
  },
  {
    id: "b2",
    slug: "seated-ganapati-8",
    name: "Seated Ganapati",
    deity: "Ganesha",
    category: "bronze",
    description:
      "A serene, seated Ganapati with one palm raised in blessing. Cast in solid bronze and finished by hand, this form is traditionally the first idol placed on a new altar.",
    heightIn: 8,
    weightKg: 1.8,
    price: 9200,
    image: "/images/idols/ganapati-8.png",
  },
  {
    id: "b3",
    slug: "venugopala-18",
    name: "Venugopala",
    deity: "Krishna",
    category: "bronze",
    description:
      "Krishna as Venugopala, flute raised to his lips, weight resting gently on one leg. A larger devotional centerpiece, cast in bronze and detailed by hand over several weeks.",
    heightIn: 18,
    weightKg: 6.4,
    price: 34000,
    image: "/images/idols/krishna-18.png",
  },
  {
    id: "b4",
    slug: "rajarajeshwari-24",
    name: "Rajarajeshwari",
    deity: "Devi",
    category: "bronze",
    description:
      "A regal form of the Devi, seated in full ornamentation. This larger bronze casting is suited to a family altar or entryway, and is finished with fine hand-tooled detailing.",
    heightIn: 24,
    weightKg: 11.5,
    price: 68000,
    image: "/images/idols/devi-24.png",
  },
  {
    id: "b5",
    slug: "standing-hanuman-14",
    name: "Standing Hanuman",
    deity: "Hanuman",
    category: "bronze",
    description:
      "Hanuman in a poised standing form, palms folded in devotion. Cast in bronze using traditional methods and finished with a hand-rubbed patina.",
    heightIn: 14,
    weightKg: 4.6,
    price: 24500,
    image: "/images/idols/hanuman-print-6.png",
  },
  {
    id: "b6",
    slug: "gaja-lakshmi-10",
    name: "Gaja Lakshmi",
    deity: "Lakshmi",
    category: "bronze",
    description:
      "Lakshmi flanked by elephants in blessing, a classic form for the home altar. Solid bronze casting, finished by hand with attention to the fine detailing of the ornamentation.",
    heightIn: 10,
    weightKg: 2.4,
    price: 14200,
    image: "/images/idols/lakshmi-print-10.png",
  },

  // ---------------- 3D-printed idols ----------------
  {
    id: "p1",
    slug: "travel-ganesha-4",
    name: "Travel Ganesha",
    deity: "Ganesha",
    category: "printed",
    description:
      "A compact Ganapati built layer by layer and finished in a hand-applied bronze patina. Light enough to carry, suited to a travel shrine or a small desk altar.",
    heightIn: 4,
    weightKg: 0.2,
    price: 1400,
    image: "/images/idols/ganesha-print-4.png",
  },
  {
    id: "p2",
    slug: "veera-hanuman-6",
    name: "Veera Hanuman",
    deity: "Hanuman",
    category: "printed",
    description:
      "A poised, standing Hanuman in devotion, printed with fine layer precision and finished by hand in bronze tones for a warm, cast-metal appearance.",
    heightIn: 6,
    weightKg: 0.4,
    price: 2200,
    image: "/images/idols/hanuman-print-6.png",
  },
  {
    id: "p3",
    slug: "gaja-lakshmi-print-10",
    name: "Gaja Lakshmi",
    deity: "Lakshmi",
    category: "printed",
    description:
      "Lakshmi in blessing, printed layer by layer with fine surface detail and finished in a hand-applied bronze patina — a lighter, more accessible path to this classic form.",
    heightIn: 10,
    weightKg: 0.9,
    price: 3800,
    image: "/images/idols/lakshmi-print-10.png",
  },
  {
    id: "p4",
    slug: "seated-saraswati-7",
    name: "Seated Saraswati",
    deity: "Saraswati",
    category: "printed",
    description:
      "Saraswati seated with veena in hand, printed with careful attention to fine detail and finished in bronze tones by hand.",
    heightIn: 7,
    weightKg: 0.35,
    price: 1900,
    image: "/images/idols/ganapati-8.png",
  },
  {
    id: "p5",
    slug: "nataraja-print-9",
    name: "Nataraja",
    deity: "Shiva",
    category: "printed",
    description:
      "The cosmic dance, printed layer by layer with the fine detail this form demands, and finished by hand in a deep bronze patina.",
    heightIn: 9,
    weightKg: 0.6,
    price: 3200,
    image: "/images/idols/nataraja-12.png",
  },
  {
    id: "p6",
    slug: "krishna-flute-8",
    name: "Krishna with Flute",
    deity: "Krishna",
    category: "printed",
    description:
      "A gentle standing Krishna, flute raised, printed with fine surface precision and finished by hand in warm bronze tones.",
    heightIn: 8,
    weightKg: 0.5,
    price: 2600,
    image: "/images/idols/krishna-18.png",
  },

  // ---------------- Pooja items ----------------
  {
    id: "j1",
    slug: "kuthu-vilakku-pair",
    name: "Kuthu Vilakku Pair",
    deity: "—",
    category: "pooja",
    description:
      "A pair of traditional standing lamps, cast in bronze, for daily lamp-lighting at the altar. Finished with a hand-polished glow.",
    heightIn: 11,
    weightKg: 1.6,
    price: 2600,
    image: "/images/pooja/diya-pair.png",
  },
  {
    id: "j2",
    slug: "kalasha",
    name: "Kalasha",
    deity: "—",
    category: "pooja",
    description:
      "A traditional consecration vessel in solid bronze, shaped for daily and festival use at the altar.",
    heightIn: 6,
    weightKg: 0.7,
    price: 1800,
    image: "/images/pooja/kalasha.png",
  },
  {
    id: "j3",
    slug: "temple-bell",
    name: "Temple Bell",
    deity: "—",
    category: "pooja",
    description:
      "A hand-cast bronze bell for aarti and daily invocation, tuned for a clear, resonant tone.",
    heightIn: 5,
    weightKg: 0.5,
    price: 1200,
    image: "/images/pooja/bell.png",
  },
  {
    id: "j4",
    slug: "panchapatra-spoon",
    name: "Panchapatra & Spoon",
    deity: "—",
    category: "pooja",
    description:
      "A traditional bronze vessel and spoon set for ritual water offerings, cast and finished by hand.",
    heightIn: 3,
    weightKg: 0.3,
    price: 950,
    image: "/images/pooja/panchapatra.png",
  },
  {
    id: "j5",
    slug: "agarbatti-stand",
    name: "Agarbatti Stand",
    deity: "—",
    category: "pooja",
    description:
      "A bronze incense stand for daily offering, cast in a slender traditional form.",
    heightIn: 8,
    weightKg: 0.3,
    price: 650,
    image: "/images/pooja/incense-holder.png",
  },
  {
    id: "j6",
    slug: "pooja-thali-set",
    name: "Pooja Thali Set",
    deity: "—",
    category: "pooja",
    description:
      "A complete bronze thali set for daily worship, including plate, lamp, bell, and vessel, cast and finished by hand.",
    heightIn: 10,
    weightKg: 1.9,
    price: 3400,
    image: "/images/pooja/plate.png",
  },
];

export const categoryMeta = {
  bronze: {
    label: "Bronze Idols",
    description:
      "Cast in solid bronze using traditional lost-wax methods, one mould at a time.",
  },
  printed: {
    label: "3D-Printed Idols",
    description:
      "Built layer by layer with fine precision, finished by hand in a bronze patina.",
  },
  pooja: {
    label: "Pooja Items",
    description:
      "Bronze essentials for the daily altar — lamps, bells, vessels, and more.",
  },
} as const;
