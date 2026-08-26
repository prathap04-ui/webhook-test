"use client"
import Link from "next/link"
import { ArrowLeft, LockKeyhole, ShieldCheck } from "lucide-react"
import { useState } from "react"
import { useRouter } from "next/navigation"

export default function CheckoutPage() {
  const router = useRouter()
  const [submitted, setSubmitted] = useState(false)
  const [method, setMethod] = useState("card")
  if (submitted)
    return (
      <main className="grid min-h-screen place-items-center px-5 text-center">
        <div>
          <div className="text-gold mx-auto grid h-16 w-16 place-items-center rounded-full bg-primary">
            <ShieldCheck size={28} />
          </div>
          <p className="text-gold mt-7 text-[11px] tracking-[.3em] uppercase">
            Order confirmed
          </p>
          <h1 className="font-display mt-3 text-6xl text-primary">
            A beautiful journey
            <br />
            <em className="text-bronze font-normal">begins here.</em>
          </h1>
          <p className="mx-auto mt-5 max-w-md text-sm leading-7 text-muted-foreground">
            Your order #TRV-24081 is being prepared with care. We&apos;ll send
            tracking details to your email.
          </p>
          <Link
            href="/orders/TRV-24081"
            className="mt-8 inline-flex bg-primary px-7 py-4 text-xs font-semibold tracking-widest text-primary-foreground uppercase"
          >
            Track my order
          </Link>
        </div>
      </main>
    )
  return (
    <main className="min-h-screen">
      <header className="border-b border-border px-5 py-5 lg:px-10">
        <div className="mx-auto flex max-w-7xl items-center justify-between">
          <Link href="/" className="font-display text-3xl text-primary">
            Triveni Arts
          </Link>
          <span className="flex items-center gap-2 text-xs tracking-widest text-muted-foreground uppercase">
            <LockKeyhole size={14} /> Secure checkout
          </span>
        </div>
      </header>
      <div className="mx-auto max-w-7xl px-5 py-12 lg:px-10">
        <Link
          href="/cart"
          className="inline-flex items-center gap-2 text-xs tracking-widest text-muted-foreground uppercase"
        >
          <ArrowLeft size={14} /> Back to bag
        </Link>
        <h1 className="font-display mt-8 text-6xl text-primary">
          Complete your <em className="text-bronze font-normal">order.</em>
        </h1>
        <form
          onSubmit={(e) => {
            e.preventDefault()
            setSubmitted(true)
          }}
          className="mt-10 grid gap-12 lg:grid-cols-[1fr_360px]"
        >
          <div className="space-y-10">
            <section>
              <h2 className="font-display text-3xl text-primary">
                Delivery details
              </h2>
              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                <input
                  required
                  placeholder="Full name"
                  className="focus:border-gold border border-border bg-transparent px-4 py-4 text-sm outline-none sm:col-span-2"
                />
                <input
                  required
                  type="email"
                  placeholder="Email address"
                  className="focus:border-gold border border-border bg-transparent px-4 py-4 text-sm outline-none"
                />
                <input
                  required
                  placeholder="Phone number"
                  className="focus:border-gold border border-border bg-transparent px-4 py-4 text-sm outline-none"
                />
                <input
                  required
                  placeholder="Address"
                  className="focus:border-gold border border-border bg-transparent px-4 py-4 text-sm outline-none sm:col-span-2"
                />
                <input
                  required
                  placeholder="City"
                  className="focus:border-gold border border-border bg-transparent px-4 py-4 text-sm outline-none"
                />
                <input
                  required
                  placeholder="PIN code"
                  pattern="[0-9]{6}"
                  className="focus:border-gold border border-border bg-transparent px-4 py-4 text-sm outline-none"
                />
              </div>
            </section>
            <section>
              <h2 className="font-display text-3xl text-primary">
                Payment method
              </h2>
              <div className="mt-5 grid gap-3 sm:grid-cols-3">
                {[
                  ["card", "Card"],
                  ["upi", "UPI"],
                  ["cod", "Cash on delivery"],
                ].map(([value, label]) => (
                  <label
                    key={value}
                    className={`cursor-pointer border p-4 text-sm ${method === value ? "border-gold bg-gold/10" : "border-border"}`}
                  >
                    <input
                      type="radio"
                      name="payment"
                      value={value}
                      checked={method === value}
                      onChange={() => setMethod(value)}
                      className="sr-only"
                    />
                    <span className="text-primary">{label}</span>
                  </label>
                ))}
              </div>
            </section>
          </div>
          <aside className="h-fit bg-primary p-7 text-primary-foreground">
            <h2 className="font-display text-3xl">Order summary</h2>
            <div className="mt-7 space-y-4 border-b border-primary-foreground/20 pb-6 text-sm">
              <div className="flex justify-between">
                <span className="text-primary-foreground/70">
                  Dancing Nataraja × 1
                </span>
                <span>₹18,500</span>
              </div>
              <div className="flex justify-between">
                <span className="text-primary-foreground/70">
                  Lakshmi Deepa × 1
                </span>
                <span>₹6,800</span>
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
            <button className="bg-gold mt-7 w-full py-4 text-xs font-semibold tracking-widest text-primary uppercase">
              Place order
            </button>
            <p className="mt-5 flex gap-2 text-xs leading-5 text-primary-foreground/60">
              <ShieldCheck size={16} className="text-gold shrink-0" /> Your
              payment details are encrypted and never stored.
            </p>
          </aside>
        </form>
      </div>
    </main>
  )
}
