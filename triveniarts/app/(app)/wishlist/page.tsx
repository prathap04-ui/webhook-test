import Link from "next/link"
import { products, formatINR } from "@/lib/catalog"
import Image from "next/image";
export default function WishlistPage() {
  return (
    <main className="min-h-screen">
      <header className="border-b border-border px-5 py-5 lg:px-10">
        <div className="mx-auto flex max-w-7xl items-center justify-between">
          <Link href="/" className="font-display text-3xl text-primary">
            Triveni Arts
          </Link>
          <Link
            href="/cart"
            className="text-xs tracking-widest text-muted-foreground uppercase"
          >
            Bag
          </Link>
        </div>
      </header>
      <div className="mx-auto max-w-7xl px-5 py-14 lg:px-10">
        <p className="text-gold text-[11px] tracking-[.3em] uppercase">
          Saved with intention
        </p>
        <h1 className="font-display mt-3 text-6xl text-primary">
          Your wishlist.
        </h1>
        <div className="mt-10 grid gap-7 sm:grid-cols-2 lg:grid-cols-4">
          {products.slice(0, 3).map((item) => (
            <Link
              href={`/products/${item.slug}`}
              key={item.slug}
              className="group"
            >
              <div className="aspect-4/5 overflow-hidden bg-muted">
                <Image
                  src={item.images[0]}
                  alt={item.name}
                  className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                  width={600}
                  height={800}
                />
              </div>
              <h2 className="font-display mt-4 text-2xl text-primary">
                {item.name}
              </h2>
              <p className="mt-2 font-semibold text-primary">
                {formatINR(item.price)}
              </p>
            </Link>
          ))}
        </div>
      </div>
    </main>
  )
}
