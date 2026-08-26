import Link from "next/link"
import { ArrowLeft, Check, Download, Package, Truck } from "lucide-react"
export default function OrdersPage() {
  return (
    <main className="min-h-screen">
      <header className="border-b border-border px-5 py-5 lg:px-10">
        <div className="mx-auto flex max-w-7xl items-center justify-between">
          <Link href="/" className="font-display text-3xl text-primary">
            Triveni Arts
          </Link>
          <Link
            href="/account"
            className="text-xs tracking-widest text-muted-foreground uppercase"
          >
            Account
          </Link>
        </div>
      </header>
      <div className="mx-auto max-w-4xl px-5 py-14 lg:px-10">
        <Link
          href="/account"
          className="inline-flex items-center gap-2 text-xs tracking-widest text-muted-foreground uppercase"
        >
          <ArrowLeft size={14} /> Back to account
        </Link>
        <p className="text-gold mt-10 text-[11px] tracking-[.3em] uppercase">
          Your history
        </p>
        <h1 className="font-display mt-3 text-6xl text-primary">Orders.</h1>
        <article className="mt-10 border border-border">
          <div className="flex flex-col gap-3 border-b border-border p-6 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="font-display text-2xl text-primary">
                Order #TRV-24081
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                Placed 12 August 2026 · 2 pieces
              </p>
            </div>
            <span className="bg-gold/15 w-fit px-3 py-2 text-[10px] tracking-widest text-primary uppercase">
              In transit
            </span>
          </div>
          <div className="grid gap-6 p-6 sm:grid-cols-[120px_1fr]">
            <img
              src="https://images.unsplash.com/photo-1610701596007-11502861dcfa?auto=format&fit=crop&w=400&q=85"
              alt="Dancing Nataraja"
              className="h-36 w-28 object-cover"
            />
            <div>
              <h2 className="font-display text-2xl text-primary">
                Dancing Nataraja & Lakshmi Deepa
              </h2>
              <p className="mt-2 text-sm text-muted-foreground">
                Expected delivery 16–18 August · Bengaluru
              </p>
              <div className="mt-7 flex items-center justify-between gap-2 text-xs text-primary">
                <span className="text-gold flex flex-col items-center gap-2">
                  <Check size={18} />
                  <span>Confirmed</span>
                </span>
                <span className="bg-gold h-px flex-1" />
                <span className="text-gold flex flex-col items-center gap-2">
                  <Package size={18} />
                  <span>Packed</span>
                </span>
                <span className="bg-gold h-px flex-1" />
                <span className="text-gold flex flex-col items-center gap-2">
                  <Truck size={18} />
                  <span>In transit</span>
                </span>
              </div>
              <Link
                href="/invoices/TRV-24081"
                className="inline-flex items-center gap-2 border border-border px-4 py-3 text-xs tracking-widest text-primary uppercase"
              >
                <Download size={14} /> Download invoice
              </Link>
              <Link
                href="/orders/TRV-24081"
                className="border-gold mt-7 inline-flex border-b pb-2 text-xs tracking-widest text-primary uppercase"
              >
                View order details
              </Link>
            </div>
          </div>
        </article>
      </div>
    </main>
  )
}
