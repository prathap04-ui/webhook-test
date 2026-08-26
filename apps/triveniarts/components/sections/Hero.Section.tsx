"use client";

import { useEffect, useState, memo } from "react";
import { heroIdols } from "@/lib/tokens";
import { Flame } from "lucide-react";
import { Button } from "@paprflare/ui/components";
import Image from "next/image";
import dynamic from "next/dynamic";

function Hero() {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setIndex((i) => (i + 1) % heroIdols.length);
    }, 4200);
    return () => clearInterval(timer);
  }, []);

  return (
    <section className="relative overflow-hidden">
      {/* soft radial warmth, gold not glow-orange */}
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute left-1/2 top-0 h-[700px] w-[900px] -translate-x-1/2 rounded-full bg-[#D4AF37]/[0.07] blur-[150px]" />
      </div>

      <div className="relative z-10 mx-auto grid max-w-7xl items-center gap-12 px-6 py-16 lg:grid-cols-[1fr_0.95fr] lg:gap-8 lg:py-24">
        {/* LEFT — devotional copy only */}
        <div className="max-w-xl">
          <div className="mb-6 flex items-center gap-2 text-[#B8862E]">
            <Flame className="h-4 w-4" strokeWidth={1.5} />
            <span className="text-[11px] uppercase tracking-[0.24em]">
              Handcrafted with devotion
            </span>
          </div>

          <h1 className="font-serif text-[52px] font-normal leading-[1.05] tracking-[-0.02em] text-[#2A1E17] sm:text-[62px] lg:text-[72px]">
            Every idol
            <br />
            begins as a
            <br />
            <span className="italic text-[#5C1A1B]">prayer.</span>
          </h1>

          <p className="mt-7 max-w-md text-[17px] leading-8 text-[#6B5A4A]">
            Our artisans do not simply shape metal — they invite the divine into
            it, one gentle strike at a time, until the form before them begins
            to feel like it was always meant to be found.
          </p>

          <div className="mt-9 flex flex-wrap gap-3">
            <Button
              size="lg"
              className="rounded-full bg-[#5C1A1B] px-8 text-[#F4EEE1] hover:bg-[#4A1516]"
            >
              Explore Our Idols
            </Button>
            <Button
              size="lg"
              variant="outline"
              className="rounded-full border-[#B8862E]/50 bg-transparent px-8 text-[#5C1A1B] hover:bg-[#B8862E]/10"
            >
              Our Story
            </Button>
          </div>
        </div>

        {/* RIGHT — the sanctum niche, crossfading idols */}
        <div className="relative flex min-h-[460px] items-center justify-center lg:min-h-[620px]">
          {/* outer arch */}
          <div className="relative flex h-[440px] w-[360px] items-center justify-center sm:h-[540px] sm:w-[420px]">
            <div
              className="absolute inset-0 border-[3px] border-[#B8862E]/60"
              style={{ borderRadius: "220px 220px 12px 12px" }}
            />
            <div
              className="absolute inset-[10px] border border-[#B8862E]/30"
              style={{ borderRadius: "210px 210px 8px 8px" }}
            />
            <div
              className="absolute inset-0 bg-gradient-to-b from-[#F4EEE1] to-[#EDE2C9]"
              style={{
                borderRadius: "220px 220px 12px 12px",
                zIndex: -1,
              }}
            />

            {/* crossfading idols */}
            <div className="relative h-[80%] w-[80%]">
              {heroIdols.map((idol, i) => (
                <div
                  key={idol.id}
                  className="absolute inset-0 flex flex-col items-center justify-center transition-opacity duration-[1400ms] ease-in-out"
                  style={{ opacity: i === index ? 1 : 0 }}
                  aria-hidden={i !== index}
                >
                  <div className="relative h-[85%] w-full">
                    <Image
                      src={idol.image}
                      alt={`${idol.deity}, handcrafted bronze idol`}
                      fill
                      priority={i === 0}
                      className="object-contain drop-shadow-[0_30px_30px_rgba(92,26,27,0.18)]"
                      sizes="(max-width: 640px) 70vw, 340px"
                    />
                  </div>
                </div>
              ))}
            </div>

            {/* caption, also crossfades with the image */}
            <div className="absolute bottom-6 left-0 right-0 text-center">
              {heroIdols.map((idol, i) => (
                <div
                  key={idol.id}
                  className="absolute inset-x-0 transition-opacity duration-[1400ms] ease-in-out"
                  style={{ opacity: i === index ? 1 : 0 }}
                >
                  <p className="font-serif text-lg text-[#5C1A1B]">
                    {idol.deity}
                  </p>
                  <p className="mt-0.5 text-xs italic text-[#B8862E]">
                    {idol.epithet}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* progress marks — small, indicate rotation without numbers */}
          <div className="absolute -bottom-2 left-1/2 flex -translate-x-1/2 gap-2">
            {heroIdols.map((idol, i) => (
              <button
                key={idol.id}
                aria-label={`Show ${idol.deity}`}
                onClick={() => setIndex(i)}
                className="h-1.5 rounded-full transition-all duration-300"
                style={{
                  width: i === index ? "22px" : "7px",
                  backgroundColor: i === index ? "#5C1A1B" : "#B8862E55",
                }}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export const HeroSection = dynamic(() => Promise.resolve(memo(Hero)), {
  ssr: false,
});
