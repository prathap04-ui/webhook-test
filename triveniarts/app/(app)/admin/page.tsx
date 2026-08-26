"use client"

import Link from "next/link"
import Image from "next/image"
import { useMemo, useState } from "react"
import {
  BarChart3,
  FileText,
  LayoutDashboard,
  Loader2,
  Plus,
  Search,
  Sparkles,
  Trash2,
} from "lucide-react"
import { formatINR } from "@/lib/format"
import { ProductEditor } from "@/components/product-editor"
import {
  useAdminProducts,
  useAdminDashboardStats,
  deleteProductRequest,
} from "@/hooks/use-admin-products"

export default function AdminPage() {
  const [query, setQuery] = useState("")
  const [showEditor, setShowEditor] = useState(false)
  const [editingProductId, setEditingProductId] = useState<string | null>(null)
  const [deletingSlug, setDeletingSlug] = useState<string | null>(null)

  // SWR debounces nothing itself, but the query only changes the cache key
  // on each keystroke — fine at catalogue scale (hundreds, not tens of
  // thousands, of products). Swap for a debounced query if that changes.
  const { data, isLoading, error } = useAdminProducts(query)
  const items = useMemo(() => data?.items ?? [], [data])

  const { data: stats, isLoading: isLoadingStats } = useAdminDashboardStats()

  function openCreateEditor() {
    setEditingProductId(null)
    setShowEditor(true)
  }

  function openEditEditor(productId: string) {
    setEditingProductId(productId)
    setShowEditor(true)
  }

  async function handleDelete(productId: string, slug: string) {
    setDeletingSlug(slug)
    try {
      await deleteProductRequest(productId)
    } catch (err) {
      console.error("Failed to delete product:", err)
    } finally {
      setDeletingSlug(null)
    }
  }

  return (
    <main className="h-screen overflow-hidden bg-background">
      <div className="flex h-full">
        {/* Sidebar: fixed height, never scrolls, never shrinks */}
        <aside className="hidden h-full w-64 shrink-0 overflow-y-auto border-r border-border bg-primary p-7 text-primary-foreground lg:block">
          <Link href="/" className="font-display text-3xl">
            Triveni Arts
          </Link>
          <p className="mt-2 text-xs text-primary-foreground/60">
            Operations studio
          </p>
          <nav className="mt-12 grid gap-2 text-sm">
            <Link
              className="flex items-center gap-3 bg-primary-foreground/10 px-4 py-3"
              href="/admin"
            >
              <LayoutDashboard size={16} /> Overview
            </Link>
            <Link
              className="flex items-center gap-3 px-4 py-3 text-primary-foreground/70"
              href="/admin/analytics"
            >
              <BarChart3 size={16} /> Analytics
            </Link>
            <Link
              className="flex items-center gap-3 px-4 py-3 text-primary-foreground/70"
              href="/admin/orders"
            >
              <FileText size={16} /> Orders
            </Link>
            <Link
              className="flex items-center gap-3 px-4 py-3 text-primary-foreground/70"
              href="/admin/ai"
            >
              <Sparkles size={16} /> AI studio
            </Link>
          </nav>
        </aside>

        {/* Content: the only scrollable region */}
        <section className="h-full flex-1 overflow-y-auto px-5 py-7 lg:px-10">
          <div className="mx-auto max-w-6xl">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="text-gold text-[11px] tracking-[.3em] uppercase">
                  Admin dashboard
                </p>
                <h1 className="font-display mt-2 text-5xl text-primary">
                  Good morning, curator.
                </h1>
              </div>
              <button
                onClick={openCreateEditor}
                className="bg-gold inline-flex items-center gap-2 px-5 py-3 text-xs font-semibold tracking-widest text-primary uppercase"
              >
                <Plus size={16} /> Add product
              </button>
            </div>

            <div className="mt-10 grid gap-4 md:grid-cols-4">
              {[
                {
                  label: "Today's sales",
                  value: stats ? formatINR(stats.todaySales) : null,
                },
                {
                  label: "Orders",
                  value: stats ? String(stats.todayOrders) : null,
                },
                {
                  label: "Low stock",
                  value: stats ? String(stats.lowStockCount) : null,
                },
                {
                  label: "Conversion",
                  value: stats
                    ? stats.conversion
                      ? `${(stats.conversion.rate * 100).toFixed(1)}%`
                      : "—"
                    : null,
                },
              ].map(({ label, value }) => (
                <div key={label} className="border border-border bg-card p-5">
                  <p className="text-xs text-muted-foreground">{label}</p>
                  <p className="font-display mt-3 text-3xl text-primary">
                    {isLoadingStats || value === null ? (
                      <Loader2
                        size={20}
                        className="animate-spin text-muted-foreground"
                      />
                    ) : (
                      value
                    )}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-10 border border-border bg-card">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border p-5">
                <div>
                  <h2 className="font-display text-2xl text-primary">
                    Product catalogue
                  </h2>
                  <p className="mt-1 text-xs text-muted-foreground">
                    Manage copy, imagery, pricing, stock, and publication.
                  </p>
                </div>
                <label className="flex items-center gap-2 border border-border px-3 py-2">
                  <Search size={15} className="text-muted-foreground" />
                  <input
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search products"
                    className="w-44 bg-transparent text-sm outline-none"
                  />
                </label>
              </div>

              {isLoading ? (
                <div className="flex items-center justify-center gap-2 p-10 text-sm text-muted-foreground">
                  <Loader2 size={16} className="animate-spin" />
                  Loading catalogue…
                </div>
              ) : error ? (
                <p className="p-5 text-sm text-destructive">
                  Failed to load products: {error.message}
                </p>
              ) : items.length === 0 ? (
                <p className="p-5 text-sm text-muted-foreground">
                  {query
                    ? "No products match your search."
                    : "No products yet — add your first piece."}
                </p>
              ) : (
                <div className="divide-y divide-border">
                  {items.map((item) => (
                    <div
                      key={item.slug}
                      className="flex flex-wrap items-center gap-4 p-5"
                    >
                      <button
                        onClick={() => openEditEditor(item.id)}
                        className="shrink-0"
                        aria-label={`Edit ${item.name}`}
                      >
                        <Image
                          src={item.images[0]}
                          alt=""
                          width={56}
                          height={56}
                          className="h-14 w-14 object-cover"
                        />
                      </button>
                      <button
                        onClick={() => openEditEditor(item.id)}
                        className="min-w-44 flex-1 text-left"
                      >
                        <p className="font-medium text-primary">
                          {item.name}
                          {!item.isActive && (
                            <span className="ml-2 text-[10px] tracking-wider text-muted-foreground uppercase">
                              (inactive)
                            </span>
                          )}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {item.materialType} · {String(item.heightInches)} in ·{" "}
                          {String(item.weightKg)} kg
                        </p>
                        <p className="mt-1 line-clamp-1 text-xs text-muted-foreground">
                          {item.description}
                        </p>
                      </button>
                      <p className="text-sm font-semibold text-primary">
                        {formatINR(item.price)}
                      </p>
                      <button
                        onClick={() => handleDelete(item.id, item.slug)}
                        disabled={deletingSlug === item.slug}
                        aria-label={`Delete ${item.name}`}
                        className="p-2 text-muted-foreground hover:text-destructive disabled:opacity-50"
                      >
                        {deletingSlug === item.slug ? (
                          <Loader2 size={16} className="animate-spin" />
                        ) : (
                          <Trash2 size={16} />
                        )}
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </section>
      </div>

      {showEditor && (
        <ProductEditor
          productId={editingProductId ?? undefined}
          onClose={() => setShowEditor(false)}
          onSaved={() => setShowEditor(false)}
        />
      )}
    </main>
  )
}
