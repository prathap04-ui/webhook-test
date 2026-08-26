import Link from "next/link"
import { ArrowLeft, Check, MapPin, Package, Truck } from "lucide-react"
export default async function OrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  return (
    <main className="min-h-screen">
      <header className="border-b border-border px-5 py-5 lg:px-10">
        <div className="mx-auto flex max-w-7xl items-center justify-between">
          <Link href="/" className="font-display text-3xl text-primary">
            Triveni Arts
          </Link>
          <Link
            href="/orders"
            className="text-xs tracking-widest text-muted-foreground uppercase"
          >
            All orders
          </Link>
        </div>
      </header>
      <div className="mx-auto max-w-4xl px-5 py-14 lg:px-10">
        <Link
          href="/orders"
          className="inline-flex items-center gap-2 text-xs tracking-widest text-muted-foreground uppercase"
        >
          <ArrowLeft size={14} /> Back to orders
        </Link>
        <div className="mt-10 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <p className="text-gold text-[11px] tracking-[.3em] uppercase">
              Order details
            </p>
            <h1 className="font-display mt-3 text-5xl text-primary">#{id}</h1>
          </div>
          <p className="text-sm text-muted-foreground">Placed 12 August 2026</p>
        </div>
        <section className="mt-10 border border-border p-6">
          <h2 className="font-display text-3xl text-primary">
            On its way to you.
          </h2>
          <div className="mt-8 flex items-center gap-2">
            <div className="bg-gold grid h-10 w-10 place-items-center rounded-full text-primary">
              <Check size={18} />
            </div>
            <span className="bg-gold h-px flex-1" />
            <div className="bg-gold grid h-10 w-10 place-items-center rounded-full text-primary">
              <Package size={18} />
            </div>
            <span className="bg-gold h-px flex-1" />
            <div className="text-gold grid h-10 w-10 place-items-center rounded-full bg-primary">
              <Truck size={18} />
            </div>
            <span className="h-px flex-1 bg-border" />
            <div className="grid h-10 w-10 place-items-center rounded-full border border-border text-muted-foreground">
              <MapPin size={18} />
            </div>
          </div>
          <div className="mt-3 flex justify-between text-[10px] tracking-widest text-muted-foreground uppercase">
            <span>Confirmed</span>
            <span>Packed</span>
            <span>In transit</span>
            <span>Delivered</span>
          </div>
        </section>
        <section className="mt-8 divide-y divide-border border-y border-border">
          <div className="flex gap-5 py-6">
            <img
              src="https://images.unsplash.com/photo-1610701596007-11502861dcfa?auto=format&fit=crop&w=400&q=85"
              alt="Dancing Nataraja"
              className="h-28 w-24 object-cover"
            />
            <div>
              <h2 className="font-display text-2xl text-primary">
                Dancing Nataraja
              </h2>
              <p className="mt-1 text-xs text-muted-foreground">
                Chola Bronze · 14 in · Qty 1
              </p>
              <p className="mt-4 font-semibold text-primary">₹18,500</p>
            </div>
          </div>
          <div className="flex justify-between py-5 text-sm">
            <span className="text-muted-foreground">Order total</span>
            <strong className="text-primary">₹25,300</strong>
          </div>
        </section>
      </div>
    </main>
  )
}
