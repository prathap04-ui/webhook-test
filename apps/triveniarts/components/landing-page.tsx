"use client";

import { memo } from "react";
import Image from "next/image";
import { Flame, Hand, Sparkles } from "lucide-react";
import { craftGallery } from "@/lib/tokens";
import { Navbar, Footer } from "./sitechrome";
import { HeroSection } from "./sections/Hero.Section";

/* ==================================================================== */
/*  ROOT                                                                 */
/* ==================================================================== */

const LandingPageDemo = () => {
  return (
    <div className="bg-[#FBF8F2] text-[#2A1E17]">
      <Navbar />
      <HeroSection />
      <CraftIntro />
      <Gallery />
      <ArtisanStory />
      <Footer />
    </div>
  );
};

export const LandingPage = memo(LandingPageDemo);

/* ==================================================================== */
/*  3. CRAFT INTRO                                                       */
/*  Three quiet pillars describing HOW idols are made — in devotional,   */
/*  sensory language, never specs. FDM printing appears here only as     */
/*  craft ("layer by layer, patient precision"), never as a spec line.   */
/* ==================================================================== */

function CraftIntro() {
  const pillars = [
    {
      icon: Flame,
      title: "Cast in fire",
      body: "Molten bronze, poured by hand into moulds shaped from wax and clay — an art passed down through generations of our artisan families.",
    },
    {
      icon: Hand,
      title: "Finished by hand",
      body: "Every idol is polished, detailed, and blessed by hand before it leaves our workshop, so no two pieces are ever quite the same.",
    },
    {
      icon: Sparkles,
      title: "Built layer by layer",
      body: "For select forms, we build with patient, layer-by-layer precision and finish each one in a hand-applied bronze patina — devotion, either way, in the making.",
    },
  ];

  return (
    <section
      id="craft"
      className="border-t border-[#B8862E]/20 bg-[#F4EEE1] py-24"
    >
      <div className="mx-auto max-w-7xl px-6 lg:px-8">
        <div className="mb-16 max-w-xl">
          <p className="mb-3 text-[11px] uppercase tracking-[0.24em] text-[#B8862E]">
            How we create
          </p>
          <h2 className="font-serif text-[36px] leading-tight text-[#2A1E17] sm:text-[42px]">
            Craft, offered as devotion.
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-12 sm:grid-cols-3">
          {pillars.map((p) => (
            <div key={p.title}>
              <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-full bg-[#5C1A1B]">
                <p.icon className="h-5 w-5 text-[#D4AF37]" strokeWidth={1.5} />
              </div>
              <h3 className="font-serif text-xl text-[#5C1A1B]">{p.title}</h3>
              <p className="mt-3 text-[15px] leading-7 text-[#6B5A4A]">
                {p.body}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ==================================================================== */
/*  4. GALLERY                                                           */
/*  Devotional gallery — a single line of feeling per idol, no specs,    */
/*  no price. Gold-bordered frames evoke a temple wall of forms.         */
/* ==================================================================== */

function Gallery() {
  return (
    <section id="gallery" className="border-t border-[#B8862E]/20 py-24">
      <div className="mx-auto max-w-7xl px-6 lg:px-8">
        <div className="mb-14 text-center">
          <p className="mb-3 text-[11px] uppercase tracking-[0.24em] text-[#B8862E]">
            Forms we have given life
          </p>
          <h2 className="font-serif text-[36px] leading-tight text-[#2A1E17] sm:text-[42px]">
            Our idols
          </h2>
        </div>

        <div className="grid grid-cols-2 gap-6 sm:grid-cols-3 lg:grid-cols-6">
          {craftGallery.map((piece) => (
            <article key={piece.id} className="group text-center">
              <div className="relative mb-4 aspect-3/4 overflow-hidden rounded-2xl border border-[#B8862E]/25 bg-[#F4EEE1]">
                <Image
                  src={piece.image}
                  alt={`${piece.deity}, handcrafted bronze idol`}
                  fill
                  className="object-contain p-5 transition-transform duration-500 group-hover:scale-[1.05]"
                  sizes="(max-width: 640px) 45vw, (max-width: 1024px) 30vw, 16vw"
                />
              </div>
              <h3 className="font-serif text-[15px] text-[#5C1A1B]">
                {piece.deity}
              </h3>
              <p className="mt-1 text-xs italic text-[#8A7458]">{piece.line}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ==================================================================== */
/*  5. ARTISAN STORY                                                     */
/*  Warm, narrative section about the hands behind the work — grounds    */
/*  the page in people, not products.                                    */
/* ==================================================================== */

function ArtisanStory() {
  return (
    <section
      id="artisans"
      className="border-t border-[#B8862E]/20 bg-[#F4EEE1] py-24"
    >
      <div className="mx-auto grid max-w-7xl items-center gap-14 px-6 lg:grid-cols-2 lg:px-8">
        <div className="relative aspect-square overflow-hidden rounded-3xl border border-[#B8862E]/25">
          <Image
            src="/images/artisan-at-work.jpg"
            alt="An artisan hand-finishing a bronze idol"
            fill
            className="object-cover"
            sizes="(max-width: 1024px) 90vw, 45vw"
          />
        </div>

        <div className="max-w-lg">
          <p className="mb-3 text-[11px] uppercase tracking-[0.24em] text-[#B8862E]">
            The hands behind every idol
          </p>
          <h2 className="font-serif text-[34px] leading-tight text-[#2A1E17] sm:text-[40px]">
            A craft carried through generations.
          </h2>
          <p className="mt-6 text-[16px] leading-8 text-[#6B5A4A]">
            Our artisans learned this craft the way it has always been learned —
            seated beside a father, an uncle, an elder, watching wax become form
            and form become fire. What they carry forward is not only technique,
            but a way of seeing each idol as a presence to be welcomed, not
            merely made.
          </p>
          <p className="mt-4 text-[16px] leading-8 text-[#6B5A4A]">
            We believe that devotion shows in the details — the tilt of a palm
            in blessing, the calm in a carved face — and that is what we ask of
            every hand that works in our workshop.
          </p>
        </div>
      </div>
    </section>
  );
}

