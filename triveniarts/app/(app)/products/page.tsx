import Link from "next/link"
import { ArrowLeft, Heart, ShoppingBag, Star } from "lucide-react"

const items = [
  [
    "Dancing Nataraja",
    "Chola Bronze · 14 in",
    "₹18,500",
    "https://images.unsplash.com/photo-1610701596007-11502861dcfa?auto=format&fit=crop&w=900&q=85",
  ],
  [
    "Lakshmi Deepa",
    "Hand-cast Brass · 9 in",
    "₹6,800",
    "https://images.unsplash.com/photo-1604608672516-f1b9d1c8c1b1?auto=format&fit=crop&w=900&q=85",
  ],
  [
    "Ganesha Abhaya",
    "Panchaloha · 8 in",
    "₹12,400",
    "https://images.unsplash.com/photo-1567591414240-e1c0c9a27a31?auto=format&fit=crop&w=900&q=85",
  ],
  [
    "Vishnu on Garuda",
    "Lost-wax Bronze · 11 in",
    "₹24,800",
    "https://images.unsplash.com/photo-1548013146-72479768bada?auto=format&fit=crop&w=900&q=85",
  ],
]
export default function ProductsPage() {
  return (
    <main className="min-h-screen">
      <header className="border-b border-border px-5 py-5 lg:px-10">
        <div className="mx-auto flex max-w-7xl items-center justify-between">
          <Link href="/" className="font-display text-3xl text-primary">
            Triveni Arts
          </Link>
          <Link
            href="/cart"
            className="flex items-center gap-2 text-sm text-primary"
          >
            <ShoppingBag size={18} /> Bag (2)
          </Link>
        </div>
      </header>
      <div className="mx-auto max-w-7xl px-5 py-14 lg:px-10">
        <Link
          href="/"
          className="flex items-center gap-2 text-xs tracking-widest text-muted-foreground uppercase"
        >
          <ArrowLeft size={14} /> Back home
        </Link>
        <div className="mt-8 flex flex-col justify-between gap-5 border-b border-border pb-8 md:flex-row md:items-end">
          <div>
            <p className="text-gold text-[11px] tracking-[.3em] uppercase">
              The collection
            </p>
            <h1 className="font-display mt-3 text-6xl text-primary">
              Objects with <em className="text-bronze font-normal">soul.</em>
            </h1>
          </div>
          <select className="border border-border bg-background px-4 py-3 text-xs tracking-widest text-primary uppercase">
            <option>Sort: Featured</option>
            <option>Price: Low to high</option>
            <option>Newest</option>
          </select>
        </div>
        <div className="mt-10 grid gap-x-7 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
          {items.map(([name, detail, price, image]) => (

            
            <Link
              href={`/products/${items
                .find((item) => item[0] === name)?.[0]
                .toLowerCase()
                .replaceAll(" ", "-")}`}
              key={name}
              className="group"
            >
              <div className="relative aspect-[4/5] overflow-hidden bg-muted">
                <img
                  src={image}
                  alt={name}
                  className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                />
                <button
                  aria-label={`Save ${name}`}
                  className="absolute top-3 right-3 grid h-9 w-9 place-items-center rounded-full bg-background/90 text-primary"
                >
                  <Heart size={17} />
                </button>
              </div>
              <div className="pt-4">
                <h2 className="font-display text-2xl text-primary">{name}</h2>
                <p className="mt-1 text-xs text-muted-foreground">{detail}</p>
                <div className="mt-3 flex items-center justify-between">
                  <span className="text-gold flex gap-1">
                    <Star size={12} fill="currentColor" />
                    <Star size={12} fill="currentColor" />
                    <Star size={12} fill="currentColor" />
                    <Star size={12} fill="currentColor" />
                    <Star size={12} fill="currentColor" />
                  </span>
                  <span className="font-semibold text-primary">{price}</span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </main>
  )
}
