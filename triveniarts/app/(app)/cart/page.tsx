import Link from "next/link"
import { ArrowLeft, Minus, Plus, ShoppingBag } from "lucide-react"
const items = [
  [
    "Dancing Nataraja",
    "Chola Bronze · 14 in",
    "₹18,500",
    "https://images.unsplash.com/photo-1610701596007-11502861dcfa?auto=format&fit=crop&w=400&q=85",
  ],
  [
    "Lakshmi Deepa",
    "Hand-cast Brass · 9 in",
    "₹6,800",
    "https://images.unsplash.com/photo-1604608672516-f1b9d1c8c1b1?auto=format&fit=crop&w=400&q=85",
  ],
]
export default function CartPage() {
  return (
    <main className="min-h-screen">
      <header className="border-b border-border px-5 py-5 lg:px-10">
        <div className="mx-auto flex max-w-7xl items-center justify-between">
          <Link href="/" className="font-display text-3xl text-primary">
            Triveni Arts
          </Link>
          <span className="text-xs tracking-widest text-muted-foreground uppercase">
            Your collection · 2 pieces
          </span>
        </div>
      </header>
      <div className="mx-auto max-w-7xl px-5 py-14 lg:px-10">
        <Link
          href="/products"
          className="flex items-center gap-2 text-xs tracking-widest text-muted-foreground uppercase"
        >
          <ArrowLeft size={14} /> Continue shopping
        </Link>
        <h1 className="font-display mt-8 text-6xl text-primary">
          Your <em className="text-bronze font-normal">collection.</em>
        </h1>
        <div className="mt-10 grid gap-12 lg:grid-cols-[1fr_360px]">
          <div className="divide-y divide-border border-y border-border">
            {items.map(([name, detail, price, image]) => (
              <div className="flex gap-5 py-6" key={name}>
                <img
                  src={image}
                  alt={name}
                  className="h-32 w-28 object-cover"
                />
                <div className="flex flex-1 flex-col justify-between">
                  <div>
                    <h2 className="font-display text-2xl text-primary">
                      {name}
                    </h2>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {detail}
                    </p>
                  </div>
                  <div className="flex items-center gap-4 text-muted-foreground">
                    <button aria-label="Decrease quantity">
                      <Minus size={14} />
                    </button>
                    <span>1</span>
                    <button aria-label="Increase quantity">
                      <Plus size={14} />
                    </button>
                  </div>
                </div>
                <p className="font-semibold text-primary">{price}</p>
              </div>
            ))}
          </div>
          <aside className="h-fit bg-primary p-7 text-primary-foreground">
            <h2 className="font-display text-3xl">Order summary</h2>
            <div className="mt-7 space-y-4 border-b border-primary-foreground/20 pb-6 text-sm">
              <div className="flex justify-between">
                <span className="text-primary-foreground/70">Subtotal</span>
                <span>₹25,300</span>
              </div>
              <div className="flex justify-between">
                <span className="text-primary-foreground/70">Shipping</span>
                <span className="text-gold">Complimentary</span>
              </div>
            </div>
            <div className="mt-5 flex justify-between text-lg">
              <span>Total</span>
              <strong>₹25,300</strong>
            </div>
            <Link
              href="/checkout"
              className="bg-gold mt-7 block w-full py-4 text-center text-xs font-semibold tracking-widest text-primary uppercase"
            >
              Proceed to checkout
            </Link>
            <p className="mt-5 flex items-center gap-2 text-xs text-primary-foreground/60">
              <ShoppingBag size={15} /> Packed with care from our atelier.
            </p>
          </aside>
        </div>
      </div>
    </main>
  )
}
