"use client";

import { memo, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Search,
  SlidersHorizontal,
  ChevronLeft,
  ChevronRight,
  ArrowUpDown,
} from "lucide-react";
import { products, categoryMeta, type Product } from "@/lib/catalog";

/* ==================================================================== */
/*  ROOT — three fully separate category sections. Each owns its own    */
/*  search, filter, sort, and pagination state — nothing shared across  */
/*  categories, per direction.                                          */
/* ==================================================================== */

const ProductsListPageDemo = () => {
  return (
    <div className="min-h-screen bg-[#FBF8F2] text-[#2A1E17]">
      <PageHeader />
      <CategorySection category="bronze" />
      <CategorySection category="printed" />
      <CategorySection category="pooja" />
    </div>
  );
};

export const ProductsListPage = memo(ProductsListPageDemo);

function PageHeader() {
  return (
    <div className="border-b border-[#B8862E]/20 bg-[#F4EEE1] py-14">
      <div className="mx-auto max-w-7xl px-6 lg:px-8">
        <p className="mb-3 text-[11px] uppercase tracking-[0.24em] text-[#B8862E]">
          Our full collection
        </p>
        <h1 className="font-serif text-[40px] leading-tight text-[#2A1E17] sm:text-[48px]">
          Idols & pooja items
        </h1>
        <p className="mt-3 max-w-lg text-[15px] leading-7 text-[#6B5A4A]">
          Browse bronze idols, 3D-printed idols, and pooja items — each shown
          separately below with its own search and filters.
        </p>
      </div>
    </div>
  );
}

/* ==================================================================== */
/*  CATEGORY SECTION                                                     */
/*  Self-contained: search, deity filter, price filter, sort, and        */
/*  pagination all scoped to this category only.                        */
/* ==================================================================== */

type SortKey =
  "featured" | "price-asc" | "price-desc" | "height-asc" | "height-desc";
const PAGE_SIZE = 8;

function CategorySection({ category }: { category: Product["category"] }) {
  const meta = categoryMeta[category];
  const allInCategory = useMemo(
    () => products.filter((p) => p.category === category),
    [category],
  );

  const deities = useMemo(() => {
    const set = new Set(
      allInCategory.map((p) => p.deity).filter((d) => d !== "—"),
    );
    return Array.from(set).sort();
  }, [allInCategory]);

  const [query, setQuery] = useState("");
  const [deityFilter, setDeityFilter] = useState<string>("all");
  const [priceFilter, setPriceFilter] = useState<string>("all");
  const [sort, setSort] = useState<SortKey>("featured");
  const [page, setPage] = useState(1);
  const [filtersOpen, setFiltersOpen] = useState(false);

  const priceBands: Record<string, (p: Product) => boolean> = {
    all: () => true,
    "under-2000": (p) => p.price < 2000,
    "2000-10000": (p) => p.price >= 2000 && p.price <= 10000,
    "10000-30000": (p) => p.price > 10000 && p.price <= 30000,
    "above-30000": (p) => p.price > 30000,
  };

  const filtered = useMemo(() => {
    let list = allInCategory.filter((p) => {
      const matchesQuery =
        query.trim() === "" ||
        p.name.toLowerCase().includes(query.toLowerCase()) ||
        p.deity.toLowerCase().includes(query.toLowerCase());
      const matchesDeity = deityFilter === "all" || p.deity === deityFilter;
      const matchesPrice = priceBands[priceFilter](p);
      return matchesQuery && matchesDeity && matchesPrice;
    });

    switch (sort) {
      case "price-asc":
        list = [...list].sort((a, b) => a.price - b.price);
        break;
      case "price-desc":
        list = [...list].sort((a, b) => b.price - a.price);
        break;
      case "height-asc":
        list = [...list].sort((a, b) => a.heightIn - b.heightIn);
        break;
      case "height-desc":
        list = [...list].sort((a, b) => b.heightIn - a.heightIn);
        break;
      default:
        break;
    }
    return list;
  }, [allInCategory, query, deityFilter, priceFilter, sort]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const pageItems = filtered.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE,
  );

  function resetPage() {
    setPage(1);
  }

  return (
    <section id={category} className="border-b border-[#B8862E]/15 py-16">
      <div className="mx-auto max-w-7xl px-6 lg:px-8">
        {/* Section header */}
        <div className="mb-8">
          <h2 className="font-serif text-[30px] text-[#5C1A1B] sm:text-[34px]">
            {meta.label}
          </h2>
          <p className="mt-2 max-w-md text-sm text-[#8A7458]">
            {meta.description}
          </p>
        </div>

        {/* Controls: search, filters, sort — scoped to this category */}
        <div className="mb-8 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative w-full max-w-sm">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#B8862E]" />
            <input
              type="text"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                resetPage();
              }}
              placeholder={`Search ${meta.label.toLowerCase()}…`}
              className="w-full rounded-full border border-[#B8862E]/30 bg-white py-2.5 pl-10 pr-4 text-sm text-[#2A1E17] placeholder:text-[#B0A18F] focus:border-[#5C1A1B] focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={() => setFiltersOpen((v) => !v)}
              className="flex items-center gap-2 rounded-full border border-[#B8862E]/30 bg-white px-4 py-2.5 text-sm text-[#5C1A1B] hover:bg-[#F4EEE1]"
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
              Filters
            </button>

            <div className="relative flex items-center gap-2 rounded-full border border-[#B8862E]/30 bg-white px-4 py-2.5 text-sm text-[#5C1A1B]">
              <ArrowUpDown className="h-3.5 w-3.5" />
              <select
                value={sort}
                onChange={(e) => {
                  setSort(e.target.value as SortKey);
                  resetPage();
                }}
                className="cursor-pointer bg-transparent pr-1 text-sm text-[#5C1A1B] focus:outline-none"
              >
                <option value="featured">Featured</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="height-asc">Height: Small to Large</option>
                <option value="height-desc">Height: Large to Small</option>
              </select>
            </div>
          </div>
        </div>

        {/* Expandable filter row */}
        {filtersOpen && (
          <div className="mb-8 flex flex-wrap gap-6 rounded-2xl border border-[#B8862E]/20 bg-[#F4EEE1] p-5">
            {deities.length > 0 && (
              <div>
                <p className="mb-2 text-[10px] uppercase tracking-[0.16em] text-[#8A7458]">
                  Deity
                </p>
                <div className="flex flex-wrap gap-2">
                  <FilterChip
                    active={deityFilter === "all"}
                    onClick={() => {
                      setDeityFilter("all");
                      resetPage();
                    }}
                  >
                    All
                  </FilterChip>
                  {deities.map((d) => (
                    <FilterChip
                      key={d}
                      active={deityFilter === d}
                      onClick={() => {
                        setDeityFilter(d);
                        resetPage();
                      }}
                    >
                      {d}
                    </FilterChip>
                  ))}
                </div>
              </div>
            )}

            <div>
              <p className="mb-2 text-[10px] uppercase tracking-[0.16em] text-[#8A7458]">
                Price
              </p>
              <div className="flex flex-wrap gap-2">
                {[
                  { key: "all", label: "All" },
                  { key: "under-2000", label: "Under ₹2,000" },
                  { key: "2000-10000", label: "₹2,000 – ₹10,000" },
                  { key: "10000-30000", label: "₹10,000 – ₹30,000" },
                  { key: "above-30000", label: "Above ₹30,000" },
                ].map((band) => (
                  <FilterChip
                    key={band.key}
                    active={priceFilter === band.key}
                    onClick={() => {
                      setPriceFilter(band.key);
                      resetPage();
                    }}
                  >
                    {band.label}
                  </FilterChip>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Results count */}
        <p className="mb-5 text-xs text-[#8A7458]">
          {filtered.length} {filtered.length === 1 ? "piece" : "pieces"}
        </p>

        {/* Product grid */}
        {pageItems.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[#B8862E]/30 py-16 text-center text-sm text-[#8A7458]">
            No pieces match your search in {meta.label.toLowerCase()}.
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-6 sm:grid-cols-3 lg:grid-cols-4">
            {pageItems.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}

        {/* Pagination — scoped to this category */}
        {totalPages > 1 && (
          <div className="mt-10 flex items-center justify-center gap-2">
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              className="flex h-9 w-9 items-center justify-center rounded-full border border-[#B8862E]/30 text-[#5C1A1B] disabled:opacity-30"
              aria-label="Previous page"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>

            {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
              <button
                key={p}
                onClick={() => setPage(p)}
                className="flex h-9 w-9 items-center justify-center rounded-full text-sm transition-colors"
                style={{
                  backgroundColor:
                    p === currentPage ? "#5C1A1B" : "transparent",
                  color: p === currentPage ? "#F4EEE1" : "#6B5A4A",
                  border: p === currentPage ? "none" : "1px solid #B8862E4D",
                }}
              >
                {p}
              </button>
            ))}

            <button
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
              className="flex h-9 w-9 items-center justify-center rounded-full border border-[#B8862E]/30 text-[#5C1A1B] disabled:opacity-30"
              aria-label="Next page"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>
    </section>
  );
}

function FilterChip({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      className="rounded-full px-3.5 py-1.5 text-xs transition-colors"
      style={{
        backgroundColor: active ? "#5C1A1B" : "#FFFFFF",
        color: active ? "#F4EEE1" : "#6B5A4A",
        border: active ? "none" : "1px solid #B8862E4D",
      }}
    >
      {children}
    </button>
  );
}

function ProductCard({ product }: { product: Product }) {
  return (
    <Link href={`/products/${product.slug}`} className="group block">
      <div className="relative mb-3 aspect-[3/4] overflow-hidden rounded-2xl border border-[#B8862E]/20 bg-[#F4EEE1]">
        <Image
          src={product.image}
          alt={product.name}
          fill
          className="object-contain p-5 transition-transform duration-500 group-hover:scale-[1.05]"
          sizes="(max-width: 640px) 45vw, (max-width: 1024px) 30vw, 22vw"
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
  );
}
