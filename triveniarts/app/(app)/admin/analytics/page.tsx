"use client"

import Link from "next/link"
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts"

const revenue = [
  { day: "Mon", value: 42 },
  { day: "Tue", value: 68 },
  { day: "Wed", value: 55 },
  { day: "Thu", value: 91 },
  { day: "Fri", value: 76 },
  { day: "Sat", value: 120 },
  { day: "Sun", value: 98 },
]
const products = [
  { name: "Nataraja", value: 38 },
  { name: "Lakshmi Deepa", value: 27 },
  { name: "Ganesha", value: 21 },
  { name: "Vishnu", value: 14 },
]
export default function AnalyticsPage() {
  return (
    <main className="min-h-screen bg-background px-5 py-8 lg:px-10">
      <div className="mx-auto max-w-7xl">
        <Link
          href="/admin"
          className="text-xs tracking-widest text-muted-foreground uppercase"
        >
          ← Back to admin
        </Link>
        <div className="mt-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-gold text-[11px] tracking-[.3em] uppercase">
              Commerce intelligence
            </p>
            <h1 className="font-display mt-2 text-5xl text-primary">
              Orders at a glance.
            </h1>
          </div>
          <select className="border border-border bg-card px-4 py-3 text-sm">
            <option>Last 30 days</option>
            <option>Last 7 days</option>
            <option>This year</option>
          </select>
        </div>
        <div className="mt-10 grid gap-4 md:grid-cols-4">
          {[
            ["Revenue", "₹8.42L"],
            ["Orders", "184"],
            ["Average order", "₹4,576"],
            ["Returning customers", "42%"],
          ].map(([label, value]) => (
            <div className="border border-border bg-card p-5" key={label}>
              <p className="text-xs text-muted-foreground">{label}</p>
              <p className="font-display mt-3 text-3xl text-primary">{value}</p>
              <p className="mt-2 text-xs text-emerald-700">
                ↑ 12.4% vs prior period
              </p>
            </div>
          ))}
        </div>
        <div className="mt-6 grid gap-6 lg:grid-cols-[1.4fr_1fr]">
          <section className="border border-border bg-card p-5">
            <h2 className="font-display text-2xl text-primary">
              Revenue trend
            </h2>
            <div className="mt-6 h-72">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={revenue}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                  <XAxis dataKey="day" />
                  <YAxis />
                  <Tooltip />
                  <Line
                    type="monotone"
                    dataKey="value"
                    stroke="var(--primary)"
                    strokeWidth={3}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </section>
          <section className="border border-border bg-card p-5">
            <h2 className="font-display text-2xl text-primary">Top products</h2>
            <div className="mt-6 h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={products} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                  <XAxis type="number" />
                  <YAxis type="category" dataKey="name" width={90} />
                  <Tooltip />
                  <Bar dataKey="value" fill="var(--gold)" radius={0} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </section>
        </div>
        <div className="mt-6 grid gap-6 md:grid-cols-3">
          {[
            ["Paid orders", "154"],
            ["Processing", "18"],
            ["Delivered", "126"],
          ].map(([label, value]) => (
            <div className="border border-border bg-card p-6" key={label}>
              <p className="text-xs tracking-widest text-muted-foreground uppercase">
                {label}
              </p>
              <p className="font-display mt-4 text-4xl text-primary">{value}</p>
              <div className="mt-5 h-2 bg-muted">
                <div
                  className="bg-gold h-full"
                  style={{ width: `${Math.min(Number(value) / 1.84, 100)}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </main>
  )
}
