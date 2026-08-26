"use client"

import Link from "next/link"
import { useMemo, useState } from "react"
import { Copy, Search, Sparkles } from "lucide-react"
import { products } from "@/lib/catalog"

export default function AIStudio() {
  const [selected, setSelected] = useState(products[0].slug)
  const [search, setSearch] = useState("")
  const [notes, setNotes] = useState("")
  const [type, setType] = useState("description")
  const [result, setResult] = useState("")
  const [loading, setLoading] = useState(false)
  const product = products.find((item) => item.slug === selected) ?? products[0]
  const options = useMemo(
    () =>
      products.filter((item) =>
        item.name.toLowerCase().includes(search.toLowerCase())
      ),
    [search]
  )
  async function generate() {
    setLoading(true)
    setResult("")
    const response = await fetch("/api/admin/ai", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        type,
        productName: product.name,
        materialType: product.materialType,
        existingDescription: product.description,
        ownerNotes: notes,
        seoContext: `${product.heightInches} inches tall, ${product.weightKg} kg, ${product.materialType}`,
      }),
    })
    const data = await response.json()
    setResult(data.text || data.error)
    setLoading(false)
  }
  return (
    <main className="min-h-screen bg-background px-5 py-8 lg:px-10">
      <div className="mx-auto max-w-5xl">
        <Link
          href="/admin"
          className="text-xs tracking-widest text-muted-foreground uppercase"
        >
          ← Back to admin
        </Link>
        <div className="mt-8">
          <p className="text-gold text-[11px] tracking-[.3em] uppercase">
            AI merchandising studio
          </p>
          <h1 className="font-display mt-2 text-5xl text-primary">
            Enhance what you already know.
          </h1>
          <p className="mt-4 max-w-2xl text-sm leading-7 text-muted-foreground">
            Select a product, add a little owner context, and let AI refine the
            title, description, or SEO metadata without inventing unsupported
            claims.
          </p>
        </div>
        <div className="mt-10 grid gap-6 lg:grid-cols-2">
          <section className="border border-border bg-card p-6">
            <label className="grid gap-2 text-xs tracking-wider text-muted-foreground uppercase">
              Select product
              <div className="flex items-center gap-2 border border-border bg-background p-3">
                <Search size={15} />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search catalogue"
                  className="w-full bg-transparent text-sm tracking-normal normal-case outline-none"
                />
              </div>
              <select
                value={selected}
                onChange={(e) => setSelected(e.target.value)}
                className="border border-border bg-background p-3 text-sm tracking-normal text-foreground normal-case"
              >
                {options.map((item) => (
                  <option key={item.slug} value={item.slug}>
                    {item.name} · {item.materialType}
                  </option>
                ))}
              </select>
            </label>
            <div className="mt-5 border border-border bg-background p-4">
              <p className="text-xs tracking-wider text-muted-foreground uppercase">
                Current copy
              </p>
              <p className="font-display mt-2 text-xl text-primary">
                {product.name}
              </p>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">
                {product.description}
              </p>
            </div>
            <label className="mt-5 grid gap-2 text-xs tracking-wider text-muted-foreground uppercase">
              Your notes
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={5}
                placeholder="Mention the story, intended space, finish, provenance, or any facts you want preserved..."
                className="border border-border bg-background p-3 text-sm tracking-normal text-foreground normal-case"
              />
            </label>
            <label className="mt-5 grid gap-2 text-xs tracking-wider text-muted-foreground uppercase">
              Enhance
              <select
                value={type}
                onChange={(e) => setType(e.target.value)}
                className="border border-border bg-background p-3 text-sm tracking-normal text-foreground normal-case"
              >
                <option value="title">Title + subtitle</option>
                <option value="description">Description</option>
                <option value="seo">SEO pack</option>
              </select>
            </label>
            <button
              onClick={generate}
              disabled={loading}
              className="bg-gold mt-6 inline-flex items-center gap-2 px-5 py-3 text-xs font-semibold tracking-widest text-primary uppercase disabled:opacity-60"
            >
              <Sparkles size={15} />
              {loading ? "Enhancing..." : "Enhance with AI"}
            </button>
          </section>
          <section className="min-h-96 border border-border bg-primary p-6 text-primary-foreground">
            <div className="flex items-center justify-between">
              <p className="text-gold text-[11px] tracking-[.25em] uppercase">
                Suggested output
              </p>
              {result && (
                <button
                  onClick={() => navigator.clipboard.writeText(result)}
                  aria-label="Copy AI output"
                >
                  <Copy size={16} />
                </button>
              )}
            </div>
            {result ? (
              <pre className="mt-6 font-sans text-sm leading-7 whitespace-pre-wrap text-primary-foreground/85">
                {result}
              </pre>
            ) : (
              <div className="grid h-72 place-items-center text-center">
                <div>
                  <Sparkles className="text-gold mx-auto" size={28} />
                  <p className="font-display mt-4 text-2xl">
                    Ready when you are.
                  </p>
                  <p className="mt-2 max-w-xs text-sm leading-6 text-primary-foreground/60">
                    Choose a product and add owner context to get an editable
                    enhancement.
                  </p>
                </div>
              </div>
            )}
          </section>
        </div>
      </div>
    </main>
  )
}
