"use client";

import { memo, useMemo, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Ruler,
  Scale,
  Flame,
  Layers,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { Button } from "@paprflare/ui/components";
import { products, type Product } from "@/lib/catalog";

/* ==================================================================== */
/*  ROOT                                                                 */
/*  Product detail intentionally shows only: title, description,        */
/*  weight (kg), height (in), and material (bronze / 3D-printed) —       */
/*  nothing else, per direction. Similar products follow as a scroll     */
/*  strip.                                                                */
/* ==================================================================== */

const ProductDetailPageDemo = ({ slug }: { slug: string }) => {
  const product = products.find((p) => p.slug === slug) ?? products[0];

  const similar = useMemo(() => {
    return products
      .filter((p) => p.category === product.category && p.id !== product.id)
      .slice(0, 8);
  }, [product]);

  return (
    <div className="min-h-screen bg-[#FBF8F2] text-[#2A1E17]">
      <Breadcrumb product={product} />
      <ProductDetail product={product} />
      <SimilarProductsMarquee products={similar} />
    </div>
  );
};

export const ProductDetailPage = memo(ProductDetailPageDemo);

function Breadcrumb({ product }: { product: Product }) {
  const categoryLabel =
    product.category === "bronze"
      ? "Bronze Idols"
      : product.category === "printed"
        ? "3D-Printed Idols"
        : "Pooja Items";

  return (
    <div className="border-b border-[#B8862E]/15 bg-[#F4EEE1] py-4">
      <div className="mx-auto flex max-w-7xl items-center gap-2 px-6 text-xs text-[#8A7458] lg:px-8">
        <Link href="/products" className="hover:text-[#5C1A1B]">
          Products
        </Link>
        <span>/</span>
        <Link
          href={`/products#${product.category}`}
          className="hover:text-[#5C1A1B]"
        >
          {categoryLabel}
        </Link>
        <span>/</span>
        <span className="text-[#5C1A1B]">{product.name}</span>
      </div>
    </div>
  );
}

/* ==================================================================== */
/*  PRODUCT DETAIL                                                       */
/* ==================================================================== */

function ProductDetail({ product }: { product: Product }) {
  const isPrinted = product.category === "printed";

  return (
    <section className="py-14">
      <div className="mx-auto grid max-w-7xl gap-12 px-6 lg:grid-cols-2 lg:gap-16 lg:px-8">
        {/* Image */}
        <div className="relative aspect-square overflow-hidden rounded-3xl border border-[#B8862E]/20 bg-[#F4EEE1]">
          <Image
            src={product.image}
            alt={product.name}
            fill
            priority
            className="object-contain p-12"
            sizes="(max-width: 1024px) 90vw, 45vw"
          />
        </div>

        {/* Details — title, description, weight, height, material only */}
        <div className="flex flex-col justify-center">
          {product.deity !== "—" && (
            <p className="mb-3 text-[11px] uppercase tracking-[0.22em] text-[#B8862E]">
              {product.deity}
            </p>
          )}

          <h1 className="font-serif text-[38px] leading-[1.1] text-[#2A1E17] sm:text-[44px]">
            {product.name}
          </h1>

          <p className="mt-6 max-w-md text-[16px] leading-8 text-[#6B5A4A]">
            {product.description}
          </p>

          {/* Spec strip: weight, height, material — exactly what was asked for */}
          <div className="mt-8 flex flex-wrap gap-6 border-y border-[#B8862E]/20 py-6">
            <div className="flex items-center gap-2.5">
              <Ruler className="h-4 w-4 text-[#B8862E]" strokeWidth={1.5} />
              <div>
                <p className="text-[10px] uppercase tracking-[0.14em] text-[#8A7458]">
                  Height
                </p>
                <p className="font-serif text-lg text-[#2A1E17]">
                  {product.heightIn} in
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <Scale className="h-4 w-4 text-[#B8862E]" strokeWidth={1.5} />
              <div>
                <p className="text-[10px] uppercase tracking-[0.14em] text-[#8A7458]">
                  Weight
                </p>
                <p className="font-serif text-lg text-[#2A1E17]">
                  {product.weightKg} kg
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              {isPrinted ? (
                <Layers className="h-4 w-4 text-[#B8862E]" strokeWidth={1.5} />
              ) : (
                <Flame className="h-4 w-4 text-[#B8862E]" strokeWidth={1.5} />
              )}
              <div>
                <p className="text-[10px] uppercase tracking-[0.14em] text-[#8A7458]">
                  Material
                </p>
                <p className="font-serif text-lg text-[#2A1E17]">
                  {isPrinted ? "3D-Printed Model" : "Bronze Model"}
                </p>
              </div>
            </div>
          </div>

          <p className="mt-6 font-serif text-2xl text-[#5C1A1B]">
            ₹{product.price.toLocaleString("en-IN")}
          </p>

          <div className="mt-6 flex gap-3">
            <Button
              size="lg"
              className="rounded-full bg-[#5C1A1B] px-8 text-[#F4EEE1] hover:bg-[#4A1516]"
            >
              Add to Cart
            </Button>
            <Button
              size="lg"
              variant="outline"
              className="rounded-full border-[#B8862E]/50 bg-transparent px-8 text-[#5C1A1B] hover:bg-[#B8862E]/10"
            >
              Enquire
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ==================================================================== */
/*  SIMILAR PRODUCTS — horizontal scroll strip                           */
/*  Cards for the same category, scrollable with arrow controls.         */
/* ==================================================================== */

function SimilarProductsMarquee({
  products: similar,
}: {
  products: Product[];
}) {
  const scrollRef = useRef<HTMLDivElement>(null);

  if (similar.length === 0) return null;

  function scrollBy(delta: number) {
    scrollRef.current?.scrollBy({ left: delta, behavior: "smooth" });
  }

  return (
    <section className="border-t border-[#B8862E]/15 bg-[#F4EEE1] py-16">
      <div className="mx-auto max-w-7xl px-6 lg:px-8">
        <div className="mb-8 flex items-end justify-between">
          <div>
            <p className="mb-2 text-[11px] uppercase tracking-[0.22em] text-[#B8862E]">
              You may also like
            </p>
            <h2 className="font-serif text-[28px] text-[#2A1E17]">
              Similar pieces
            </h2>
          </div>
          <div className="hidden gap-2 sm:flex">
            <button
              onClick={() => scrollBy(-320)}
              className="flex h-9 w-9 items-center justify-center rounded-full border border-[#B8862E]/30 text-[#5C1A1B] hover:bg-white"
              aria-label="Scroll left"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              onClick={() => scrollBy(320)}
              className="flex h-9 w-9 items-center justify-center rounded-full border border-[#B8862E]/30 text-[#5C1A1B] hover:bg-white"
              aria-label="Scroll right"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div
          ref={scrollRef}
          className="flex gap-5 overflow-x-auto pb-4 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden"
        >
          {similar.map((product) => (
            <Link
              key={product.id}
              href={`/products/${product.slug}`}
              className="group block w-[220px] shrink-0"
            >
              <div className="relative mb-3 aspect-[3/4] overflow-hidden rounded-2xl border border-[#B8862E]/20 bg-white">
                <Image
                  src={product.image}
                  alt={product.name}
                  fill
                  className="object-contain p-5 transition-transform duration-500 group-hover:scale-[1.05]"
                  sizes="220px"
                />
              </div>
              {product.deity !== "—" && (
                <p className="text-[10px] uppercase tracking-[0.14em] text-[#B8862E]">
                  {product.deity}
                </p>
              )}
              <h3 className="mt-1 font-serif text-[15px] text-[#2A1E17]">
                {product.name}
              </h3>
              <div className="mt-1.5 flex items-center gap-2 text-[11px] text-[#8A7458]">
                <span>{product.heightIn}" h</span>
                <span>·</span>
                <span>{product.weightKg} kg</span>
              </div>
              <p className="mt-1.5 font-serif text-[16px] text-[#5C1A1B]">
                ₹{product.price.toLocaleString("en-IN")}
              </p>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
