import Link from "next/link"
import { Download, FileText } from "lucide-react"

export default function AdminOrdersPage() {
  const orders = [
    [
      "TRV-24081",
      "Aarav Mehta",
      "Dancing Nataraja & Lakshmi Deepa",
      "₹25,300",
      "In transit",
    ],
    ["TRV-24080", "Meera Shah", "Ganesha Abhaya", "₹12,400", "Delivered"],
    ["TRV-24079", "Rohan Iyer", "Vishnu on Garuda", "₹24,800", "Processing"],
  ]
  return (
    <main className="min-h-screen bg-background px-5 py-8 lg:px-10">
      <div className="mx-auto max-w-6xl">
        <Link
          href="/admin"
          className="text-xs tracking-widest text-muted-foreground uppercase"
        >
          ← Back to admin
        </Link>
        <div className="mt-8 flex items-end justify-between gap-4">
          <div>
            <p className="text-gold text-[11px] tracking-[.3em] uppercase">
              Operations
            </p>
            <h1 className="font-display mt-2 text-5xl text-primary">Orders.</h1>
          </div>
          <span className="text-sm text-muted-foreground">
            24 orders this month
          </span>
        </div>
        <div className="mt-10 overflow-x-auto border border-border bg-card">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="border-b border-border text-xs tracking-widest text-muted-foreground uppercase">
              <tr>
                <th className="p-5">Order</th>
                <th className="p-5">Customer</th>
                <th className="p-5">Items</th>
                <th className="p-5">Total</th>
                <th className="p-5">Status</th>
                <th className="p-5">Invoice</th>
              </tr>
            </thead>
            <tbody>
              {orders.map(([id, customer, items, total, status]) => (
                <tr key={id} className="border-b border-border last:border-0">
                  <td className="p-5 font-medium text-primary">{id}</td>
                  <td className="p-5 text-muted-foreground">{customer}</td>
                  <td className="p-5 text-muted-foreground">{items}</td>
                  <td className="p-5 text-primary">{total}</td>
                  <td className="p-5">
                    <span className="bg-gold/15 px-3 py-2 text-[10px] tracking-widest text-primary uppercase">
                      {status}
                    </span>
                  </td>
                  <td className="p-5">
                    <Link
                      href={`/invoices/${id}`}
                      className="hover:text-gold inline-flex items-center gap-2 text-xs tracking-widest text-primary uppercase"
                    >
                      <Download size={14} /> Download
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="mt-8 flex items-center gap-3 border border-border bg-muted/40 p-5 text-sm text-muted-foreground">
          <FileText size={18} className="text-gold" /> Each invoice is printable
          and downloadable from the order record.
        </div>
      </div>
    </main>
  )
}
