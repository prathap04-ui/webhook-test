import Link from "next/link"
export default function AccountPage() {
  return (
    <main className="min-h-screen">
      <header className="border-b border-border px-5 py-5 lg:px-10">
        <div className="mx-auto flex max-w-7xl items-center justify-between">
          <Link href="/" className="font-display text-3xl text-primary">
            Triveni Arts
          </Link>
          <Link
            href="/products"
            className="text-xs tracking-widest text-muted-foreground uppercase"
          >
            Shop
          </Link>
        </div>
      </header>
      <div className="mx-auto max-w-4xl px-5 py-16 lg:px-10">
        <p className="text-gold text-[11px] tracking-[.3em] uppercase">
          Welcome back
        </p>
        <h1 className="font-display mt-3 text-6xl text-primary">
          Your account.
        </h1>
        <div className="mt-10 grid gap-4 sm:grid-cols-3">
          <Link href="/orders" className="border border-border p-6">
            <span className="font-display text-2xl text-primary">Orders</span>
            <p className="mt-2 text-sm text-muted-foreground">
              Track every heirloom.
            </p>
          </Link>
          <Link href="/wishlist" className="border border-border p-6">
            <span className="font-display text-2xl text-primary">Wishlist</span>
            <p className="mt-2 text-sm text-muted-foreground">
              Pieces you are considering.
            </p>
          </Link>
          <Link href="/contact" className="border border-border p-6">
            <span className="font-display text-2xl text-primary">Care</span>
            <p className="mt-2 text-sm text-muted-foreground">
              We are here to help.
            </p>
          </Link>
        </div>
      </div>
    </main>
  )
}
