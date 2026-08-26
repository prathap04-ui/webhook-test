"use client"

import Link from "next/link"
import { useMemo, useState } from "react"
import {
  Heart,
  Search,
  ShoppingBag,
  UserRound,
  ArrowRight,
  Star,
  Menu,
  X,
  Sparkles,
  ShieldCheck,
  Truck,
  Gem,
  ChevronRight,
} from "lucide-react"
import { toast, Toaster } from "sonner"
import Image from "next/image"
import { images } from "@/lib/images"

const products = [
  {
    name: "Dancing Nataraja",
    detail: "Chola Bronze · 14 in",
    price: "₹18,500",
    old: "₹22,000",
    images: [
      "https://images.unsplash.com/photo-1610701596007-11502861dcfa?auto=format&fit=crop&w=900&q=85",
    ],
    tag: "Bestseller",
  },
  {
    name: "Lakshmi Deepa",
    detail: "Hand-cast Brass · 9 in",
    price: "₹6,800",
    old: "",
    images: [
      "https://images.unsplash.com/photo-1604608672516-f1b9d1c8c1b1?auto=format&fit=crop&w=900&q=85",
    ],
    tag: "New arrival",
  },
  {
    name: "Ganesha Abhaya",
    detail: "Panchaloha · 8 in",
    price: "₹12,400",
    old: "₹14,000",
    images: [
      "https://images.unsplash.com/photo-1567591414240-e1c0c9a27a31?auto=format&fit=crop&w=900&q=85",
    ],
    tag: "Curated",
  },
]

const craftStyles = [
  {
    title: "Chola Bronze",
    note: "The eternal dance",
    image:
      "https://images.unsplash.com/photo-1590736969955-71cc94901144?auto=format&fit=crop&w=1000&q=80",
  },
  {
    title: "Temple Lamps",
    note: "Light, made tangible",
    image:
      "https://images.unsplash.com/photo-1604608672516-f1b9d1c8c1b1?auto=format&fit=crop&w=1000&q=80",
  },
  {
    title: "Panchaloha",
    note: "Five sacred metals",
    image:
      "https://images.unsplash.com/photo-1548013146-72479768bada?auto=format&fit=crop&w=1000&q=80",
  },
]

function Logo() {
  return (
    <Link
      href="/"
      className="flex items-center gap-3"
      aria-label="Triveni Arts home"
    >
      <span className="bg-[#C60036] p-2">
        <Image
          src={images.logo6}
          alt="Triveni Arts"
          width={500}
          height={500}
          className="h-12 w-auto"
        />
      </span>
    </Link>
  )
}

function Header() {
  const [open, setOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [query, setQuery] = useState("")
  const results = useMemo(
    () =>
      products
        .filter((product) =>
          `${product.name} ${product.detail}`
            .toLowerCase()
            .includes(query.trim().toLowerCase())
        )
        .slice(0, 5),
    [query]
  )
  return (
    <>
      <header className="relative z-20 border-b border-border bg-background/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-5 lg:px-10">
          <Logo />
          <nav className="hidden items-center gap-8 text-sm text-muted-foreground lg:flex">
            <Link href="/products" className="hover:text-gold transition">
              The Collection
            </Link>
            <Link href="/about" className="hover:text-gold transition">
              Our Story
            </Link>
            <Link href="/contact" className="hover:text-gold transition">
              Visit us
            </Link>
          </nav>
          <div className="flex items-center gap-4">
            <button
              aria-label="Search products"
              onClick={() => setSearchOpen(!searchOpen)}
              className="hover:text-gold text-muted-foreground"
            >
              <Search size={19} />
            </button>
            <Link
              href="/wishlist"
              aria-label="Wishlist"
              className="hover:text-gold hidden text-muted-foreground sm:block"
            >
              <Heart size={19} />
            </Link>
            <Link
              href="/account"
              aria-label="Account"
              className="hover:text-gold hidden text-muted-foreground sm:block"
            >
              <UserRound size={19} />
            </Link>
            <Link
              href="/cart"
              aria-label="Cart"
              className="relative text-primary"
            >
              <ShoppingBag size={20} />
              <span className="bg-gold absolute -top-2 -right-2 grid h-4 w-4 place-items-center rounded-full text-[10px] text-primary-foreground">
                2
              </span>
            </Link>
            <button
              aria-label="Toggle menu"
              onClick={() => setOpen(!open)}
              className="lg:hidden"
            >
              {open ? <X size={21} /> : <Menu size={21} />}
            </button>
          </div>
        </div>
        {searchOpen && (
          <div className="border-t border-border px-5 py-4 lg:px-10">
            <div className="relative mx-auto max-w-7xl">
              <label htmlFor="site-search" className="sr-only">
                Search products
              </label>
              <div className="border-gold flex items-center gap-3 border-b">
                <Search size={17} className="text-gold" />
                <input
                  id="site-search"
                  autoFocus
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Search sculptures, lamps, materials..."
                  className="w-full bg-transparent py-3 text-sm outline-none placeholder:text-muted-foreground"
                />
              </div>
              {query.trim() && (
                <div className="absolute top-full right-0 left-0 z-40 mt-2 overflow-hidden border border-border bg-background shadow-xl">
                  {results.length ? (
                    results.map((product) => (
                      <Link
                        href={`/products/${product.name.toLowerCase().replaceAll(" ", "-")}`}
                        key={product.name}
                        onClick={() => {
                          setSearchOpen(false)
                          setQuery("")
                        }}
                        className="flex items-center gap-4 border-b border-border px-4 py-3 transition last:border-0 hover:bg-muted"
                      >
                        <img
                          src={product.images[0]}
                          alt=""
                          className="h-12 w-10 object-cover"
                        />
                        <span>
                          <span className="font-display block text-lg text-primary">
                            {product.name}
                          </span>
                          <span className="text-xs text-muted-foreground">
                            {product.detail} · {product.price}
                          </span>
                        </span>
                      </Link>
                    ))
                  ) : (
                    <p className="px-4 py-4 text-sm text-muted-foreground">
                      No matching pieces found.
                    </p>
                  )}
                </div>
              )}
            </div>
          </div>
        )}
        {open && (
          <nav className="border-t border-border px-5 py-4 lg:hidden">
            <div className="flex flex-col gap-4 text-sm">
              <Link href="/products" onClick={() => setOpen(false)}>
                The Collection
              </Link>
              <Link href="/about" onClick={() => setOpen(false)}>
                Our Story
              </Link>
              <Link href="/contact" onClick={() => setOpen(false)}>
                Visit us
              </Link>
            </div>
          </nav>
        )}
      </header>
      <div className="bg-primary px-5 py-2 text-center text-[10px] tracking-[.25em] text-primary-foreground uppercase">
        Complimentary pan-India shipping on orders above ₹5,000
      </div>
    </>
  )
}

function ProductCard({ product }: { product: (typeof products)[number] }) {
  const [liked, setLiked] = useState(false)
  return (
    <article className="group">
      <div className="relative aspect-[4/5] overflow-hidden bg-muted">
        <img
          src={product.images[0]}
          alt={`${product.name} handcrafted bronze artwork`}
          className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
        />
        <div className="absolute top-3 left-3 bg-background/90 px-3 py-1 text-[10px] tracking-widest text-primary uppercase">
          {product.tag}
        </div>
        <button
          aria-label={`Save ${product.name}`}
          onClick={() => {
            setLiked(!liked)
            toast(liked ? "Removed from wishlist" : "Saved to wishlist")
          }}
          className="hover:text-gold absolute top-3 right-3 grid h-9 w-9 place-items-center rounded-full bg-background/90 text-primary transition"
        >
          {" "}
          <Heart size={17} fill={liked ? "currentColor" : "none"} />
        </button>
        <button
          onClick={() => toast("Added to your collection")}
          className="absolute right-3 bottom-3 left-3 translate-y-14 bg-primary py-3 text-xs tracking-widest text-primary-foreground uppercase opacity-0 transition group-hover:translate-y-0 group-hover:opacity-100"
        >
          Quick add
        </button>
      </div>
      <div className="flex items-start justify-between gap-3 pt-4">
        <div>
          <h3 className="font-display text-xl">{product.name}</h3>
          <p className="mt-1 text-xs text-muted-foreground">{product.detail}</p>
          <div className="text-gold mt-3 flex items-center gap-1">
            <Star size={12} fill="currentColor" />
            <Star size={12} fill="currentColor" />
            <Star size={12} fill="currentColor" />
            <Star size={12} fill="currentColor" />
            <Star size={12} fill="currentColor" />
          </div>
        </div>
        <div className="text-right">
          <p className="font-semibold text-primary">{product.price}</p>
          {product.old && (
            <p className="mt-1 text-xs text-muted-foreground line-through">
              {product.old}
            </p>
          )}
        </div>
      </div>
    </article>
  )
}

export default function TriveniHome() {
  return (
    <div className="min-h-screen">
      <Toaster position="bottom-right" />
      <Header />
      <main>
        <section className="hero-grid relative overflow-hidden border-b border-border">
          <div className="mx-auto grid max-w-7xl items-center gap-10 px-5 py-16 lg:grid-cols-[.9fr_1.1fr] lg:px-10 lg:py-24">
            <div className="animate-rise max-w-xl">
              <p className="text-gold mb-5 flex items-center gap-3 text-[11px] tracking-[.35em] uppercase">
                <span className="bg-gold h-px w-10" /> Since 1987
              </p>
              <h1 className="font-display text-6xl leading-[.92] text-primary sm:text-8xl">
                Crafted for
                <br />
                <em className="text-bronze font-normal">generations.</em>
              </h1>
              <p className="mt-7 max-w-md text-base leading-7 text-muted-foreground">
                A considered collection of South Indian bronze and brass, cast
                by hand and chosen to become part of your family&apos;s story.
              </p>
              <div className="mt-9 flex flex-wrap gap-4">
                <Link
                  href="/products"
                  className="hover:bg-bronze inline-flex items-center gap-3 bg-primary px-6 py-4 text-xs font-semibold tracking-widest text-primary-foreground uppercase transition"
                >
                  Explore the collection <ArrowRight size={16} />
                </Link>
                <Link
                  href="/about"
                  className="border-gold inline-flex items-center gap-2 border-b py-4 text-xs font-semibold tracking-widest text-primary uppercase"
                >
                  The artisan story
                </Link>
              </div>
            </div>
            <div className="relative mx-auto w-full max-w-lg">
              <div className="border-gold/30 absolute -inset-5 border" />
              <div className="border-gold/15 absolute -inset-10 border" />
              <div className="bg-bronze relative aspect-[4/5] overflow-hidden">
                <img
                  src="https://images.unsplash.com/photo-1577083552431-6e5fd01aa342?auto=format&fit=crop&w=1000&q=90"
                  alt="Sculptural bronze temple artwork"
                  className="h-full w-full object-cover mix-blend-multiply"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-primary/60 via-transparent to-transparent" />
                <div className="absolute bottom-6 left-6 text-primary-foreground">
                  <p className="font-display text-3xl">The Nataraja</p>
                  <p className="text-gold mt-1 text-xs tracking-widest uppercase">
                    A study in movement
                  </p>
                </div>
              </div>
              <div className="bg-gold absolute -top-4 -right-4 grid h-20 w-20 place-items-center rounded-full text-center text-[10px] leading-4 tracking-widest text-primary-foreground uppercase">
                Hand
                <br />
                cast
                <br />
                with care
              </div>
            </div>
          </div>
        </section>
        <section className="mx-auto max-w-7xl px-5 py-20 lg:px-10">
          <div className="mb-10 flex items-end justify-between">
            <div>
              <p className="text-gold text-[11px] tracking-[.3em] uppercase">
                Browse by tradition
              </p>
              <h2 className="font-display mt-3 text-4xl text-primary sm:text-5xl">
                Find your{" "}
                <em className="text-bronze font-normal">piece of history.</em>
              </h2>
            </div>
            <Link
              href="/products"
              className="hidden items-center gap-2 text-xs tracking-widest text-primary uppercase sm:flex"
            >
              View all <ChevronRight size={16} />
            </Link>
          </div>
          <div className="grid gap-4 md:grid-cols-3">
            {craftStyles.map((style) => (
              <Link
                href="/products"
                key={style.title}
                className="group relative aspect-[1.25] overflow-hidden bg-primary"
              >
                <img
                  src={style.image}
                  alt={style.title}
                  className="h-full w-full object-cover opacity-75 transition duration-700 group-hover:scale-110 group-hover:opacity-90"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-primary/90 via-primary/10 to-transparent" />
                <div className="absolute bottom-5 left-5 text-primary-foreground">
                  <p className="text-gold text-[10px] tracking-[.25em] uppercase">
                    {style.note}
                  </p>
                  <h3 className="font-display mt-2 text-3xl">{style.title}</h3>
                </div>
              </Link>
            ))}
          </div>
        </section>
        <section className="bg-muted/50">
          <div className="mx-auto max-w-7xl px-5 py-20 lg:px-10">
            <div className="mb-10 flex items-end justify-between">
              <div>
                <p className="text-gold text-[11px] tracking-[.3em] uppercase">
                  The edit
                </p>
                <h2 className="font-display mt-3 text-4xl text-primary sm:text-5xl">
                  Pieces worth{" "}
                  <em className="text-bronze font-normal">keeping.</em>
                </h2>
              </div>
              <Link
                href="/products"
                className="hidden items-center gap-2 text-xs tracking-widest text-primary uppercase sm:flex"
              >
                Shop all <ArrowRight size={16} />
              </Link>
            </div>
            <div className="grid gap-7 md:grid-cols-3">
              {products.map((product) => (
                <ProductCard product={product} key={product.name} />
              ))}
            </div>
          </div>
        </section>
        <section className="mx-auto grid max-w-7xl gap-12 px-5 py-20 lg:grid-cols-2 lg:items-center lg:px-10">
          <div className="bg-bronze relative aspect-square max-w-md overflow-hidden">
            <img
              src="https://images.unsplash.com/photo-1564507004663-b6dfb3c824d5?auto=format&fit=crop&w=900&q=85"
              alt="Artisan hands shaping a traditional sculpture"
              className="h-full w-full object-cover"
            />
            <div className="border-gold/60 absolute right-5 bottom-5 left-5 border bg-primary/85 p-5 text-primary-foreground">
              <p className="font-display text-2xl italic">
                “The metal remembers every touch.”
              </p>
            </div>
          </div>
          <div className="max-w-lg">
            <p className="text-gold text-[11px] tracking-[.3em] uppercase">
              Made, not manufactured
            </p>
            <h2 className="font-display mt-4 text-5xl leading-[1] text-primary">
              A living tradition,
              <br />
              <em className="text-bronze font-normal">held in your hands.</em>
            </h2>
            <p className="mt-6 text-base leading-8 text-muted-foreground">
              Every Triveni Arts piece begins as a sketch and ends as an
              heirloom. Our master artisans preserve the lost-wax casting
              process, patiently building a form that carries the warmth of the
              hand — not the sameness of a mould.
            </p>
            <Link
              href="/about"
              className="border-gold mt-8 inline-flex items-center gap-3 border-b pb-2 text-xs font-semibold tracking-widest text-primary uppercase"
            >
              Meet our artisans <ArrowRight size={15} />
            </Link>
          </div>
        </section>
        <section className="border-y border-border bg-primary text-primary-foreground">
          <div className="mx-auto grid max-w-7xl gap-8 px-5 py-10 sm:grid-cols-2 lg:grid-cols-4 lg:px-10">
            {[
              [
                ShieldCheck,
                "Made by hand",
                "Each form is individually finished",
              ],
              [Gem, "Pure materials", "Certified bronze and brass"],
              [Truck, "Sent with care", "Pan-India delivery, insured"],
              [Sparkles, "A lasting promise", "Repairs for generations"],
            ].map(([Icon, title, note]) => (
              <div className="flex gap-4" key={title as string}>
                <Icon size={24} className="text-gold shrink-0" />
                <div>
                  <p className="font-display text-xl">{title as string}</p>
                  <p className="mt-1 text-xs leading-5 text-primary-foreground/70">
                    {note as string}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>
        <section className="mx-auto max-w-3xl px-5 py-20 text-center">
          <p className="text-gold text-[11px] tracking-[.3em] uppercase">
            A note from the atelier
          </p>
          <h2 className="font-display mt-4 text-4xl text-primary sm:text-5xl">
            Stories of craft,
            <br />
            <em className="text-bronze font-normal">delivered monthly.</em>
          </h2>
          <p className="mx-auto mt-4 max-w-md text-sm leading-6 text-muted-foreground">
            New arrivals, artisan journals, and considered ways to bring ritual
            into the everyday.
          </p>
          <form
            className="border-gold mx-auto mt-8 flex max-w-md border-b"
            onSubmit={(e) => {
              e.preventDefault()
              toast("Welcome to the Triveni circle")
            }}
          >
            <input
              required
              type="email"
              placeholder="Your email address"
              aria-label="Email address"
              className="min-w-0 flex-1 bg-transparent px-1 py-4 text-sm outline-none placeholder:text-muted-foreground"
            />
            <button className="px-2 text-xs font-semibold tracking-widest text-primary uppercase">
              Subscribe
            </button>
          </form>
        </section>
      </main>
      <footer className="border-t border-border px-5 py-8 lg:px-10">
        <div className="mx-auto flex max-w-7xl flex-col gap-5 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <Logo />
          <p>© 2024 Triveni Arts. Made with reverence.</p>
          <div className="flex gap-5">
            <Link href="/shipping-policy">Shipping</Link>
            <Link href="/returns">Returns</Link>
            <Link href="/faq">FAQ</Link>
          </div>
        </div>
      </footer>
      <nav className="fixed right-0 bottom-0 left-0 z-30 flex justify-around border-t border-border bg-background/95 py-3 text-[10px] tracking-widest uppercase lg:hidden">
        <Link
          href="/"
          className="flex flex-col items-center gap-1 text-primary"
        >
          <span>⌂</span>Home
        </Link>
        <Link
          href="/products"
          className="flex flex-col items-center gap-1 text-muted-foreground"
        >
          <Search size={15} />
          Search
        </Link>
        <Link
          href="/cart"
          className="flex flex-col items-center gap-1 text-muted-foreground"
        >
          <ShoppingBag size={15} />
          Bag
        </Link>
        <Link
          href="/account"
          className="flex flex-col items-center gap-1 text-muted-foreground"
        >
          <UserRound size={15} />
          Account
        </Link>
      </nav>
    </div>
  )
}
