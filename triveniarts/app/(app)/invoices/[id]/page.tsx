"use client"

import Link from "next/link"
import { Download, Printer } from "lucide-react"
import { useParams } from "next/navigation"

export default function InvoicePage() {
  const { id } = useParams<{ id: string }>()
  function downloadInvoice() {
    const invoice = `TRIVENI ARTS\nTax Invoice #${id}\n\nBilled to: Aarav Mehta\nItem: Dancing Nataraja x 1\nSubtotal: ₹18,500\nShipping: Complimentary\nTotal: ₹18,500\n\nThank you for supporting Indian craftsmanship.`
    const blob = new Blob([invoice], { type: "text/plain;charset=utf-8" })
    const url = URL.createObjectURL(blob)
    const anchor = document.createElement("a")
    anchor.href = url
    anchor.download = `triveni-invoice-${id}.txt`
    anchor.click()
    URL.revokeObjectURL(url)
  }
  return (
    <main className="min-h-screen bg-background px-5 py-10">
      <div
        className="mx-auto max-w-3xl border border-border bg-card p-8"
        id="invoice"
      >
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="font-display text-3xl text-primary">Triveni Arts</p>
            <p className="mt-2 text-xs text-muted-foreground">
              Tax invoice · #{id}
            </p>
          </div>
          <div className="flex gap-2 print:hidden">
            <button
              onClick={downloadInvoice}
              className="inline-flex items-center gap-2 border border-border px-4 py-2 text-xs tracking-widest text-primary uppercase"
            >
              <Download size={15} /> Download
            </button>
            <button
              onClick={() => window.print()}
              className="bg-gold inline-flex items-center gap-2 px-4 py-2 text-xs tracking-widest text-primary uppercase"
            >
              <Printer size={15} /> Print / PDF
            </button>
          </div>
        </div>
        <div className="mt-12 grid gap-8 border-y border-border py-8 sm:grid-cols-2">
          <div>
            <p className="text-xs tracking-widest text-muted-foreground uppercase">
              Billed to
            </p>
            <p className="mt-2 text-primary">Aarav Mehta</p>
            <p className="text-sm text-muted-foreground">Mumbai, Maharashtra</p>
          </div>
          <div>
            <p className="text-xs tracking-widest text-muted-foreground uppercase">
              Order status
            </p>
            <p className="mt-2 text-primary">Paid · Processing</p>
            <p className="text-sm text-muted-foreground">Issued 12 Aug 2026</p>
          </div>
        </div>
        <div className="mt-8 flex justify-between text-sm">
          <span>Dancing Nataraja × 1</span>
          <span>₹18,500</span>
        </div>
        <div className="mt-6 border-t border-border pt-5 text-right">
          <p className="text-sm text-muted-foreground">Subtotal · ₹18,500</p>
          <p className="mt-2 text-sm text-muted-foreground">
            Shipping · Complimentary
          </p>
          <p className="font-display mt-4 text-3xl text-primary">
            Total · ₹18,500
          </p>
        </div>
        <Link
          href="/orders"
          className="mt-10 inline-block text-xs tracking-widest text-muted-foreground uppercase print:hidden"
        >
          ← Back to orders
        </Link>
      </div>
    </main>
  )
}
