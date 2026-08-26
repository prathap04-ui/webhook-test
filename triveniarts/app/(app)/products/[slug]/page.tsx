import Link from "next/link"
import {
  ArrowLeft,
  Check,
  Heart,
  Plus,
  ShieldCheck,
  Star,
  Truck,
} from "lucide-react"
import { notFound } from "next/navigation"
import { getProduct, relatedProducts, formatINR } from "@/lib/catalog"
import Image from "next/image";

export function generateStaticParams() {
  return [
    { slug: "dancing-nataraja" },
    { slug: "lakshmi-deepa" },
    { slug: "ganesha-abhaya" },
    { slug: "vishnu-garuda" },
  ]
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  const product = getProduct(slug)
  if (!product) notFound()
  const related = relatedProducts(product)
  return (
    <main className="min-h-screen">
      <header className="border-b border-border px-5 py-5 lg:px-10">
        <div className="mx-auto flex max-w-7xl items-center justify-between">
          <Link href="/" className="font-display text-3xl text-primary">
            Triveni Arts
          </Link>
          <Link
            href="/cart"
            className="text-xs tracking-widest text-primary uppercase"
          >
            Bag · 2 pieces
          </Link>
        </div>
      </header>
      <div className="mx-auto max-w-7xl px-5 py-10 lg:px-10">
        <Link
          href="/products"
          className="inline-flex items-center gap-2 text-xs tracking-widest text-muted-foreground uppercase"
        >
          <ArrowLeft size={14} /> Back to collection
        </Link>
        <div className="mt-10 grid gap-12 lg:grid-cols-2">
          <div className="relative aspect-4/5 overflow-hidden bg-muted">
            <Image
              src={product.images[0]}
              alt={`${product.name} handcrafted artwork`}
              className="h-full w-full object-cover"
              width={600}
              height={800}
            />
            <span className="absolute top-4 left-4 bg-background/90 px-3 py-2 text-[10px] tracking-widest text-primary uppercase">
              {product.tag}
            </span>
          </div>
          <div className="flex flex-col justify-center">
            <p className="text-gold text-[11px] tracking-[.3em] uppercase">
              {product.materialType}
            </p>
            <h1 className="font-display mt-4 text-6xl leading-none text-primary">
              {product.name}
            </h1>
            <p className="mt-3 text-sm text-muted-foreground">
              {product.detail}
            </p>
            <div className="text-gold mt-7 flex items-center gap-1">
              <Star size={14} fill="currentColor" />
              <Star size={14} fill="currentColor" />
              <Star size={14} fill="currentColor" />
              <Star size={14} fill="currentColor" />
              <Star size={14} fill="currentColor" />
              <span className="ml-2 text-xs text-muted-foreground">
                4.9 · 18 reviews
              </span>
            </div>
            <div className="mt-8 flex items-end gap-3">
              <span className="text-2xl font-semibold text-primary">
                {formatINR(product.price)}
              </span>
              {product.oldPrice && (
                <span className="text-sm text-muted-foreground line-through">
                  {formatINR(product.oldPrice)}
                </span>
              )}
            </div>
            <p className="mt-7 max-w-lg text-base leading-8 text-muted-foreground">
              {product.description}
            </p>
            <div className="mt-8 flex gap-3">
              <button className="inline-flex flex-1 items-center justify-center gap-3 bg-primary px-6 py-4 text-xs font-semibold tracking-widest text-primary-foreground uppercase">
                Add to bag <Plus size={16} />
              </button>
              <button
                aria-label="Save to wishlist"
                className="grid h-14 w-14 place-items-center border border-border text-primary"
              >
                <Heart size={19} />
              </button>
            </div>
            <div className="mt-8 grid gap-4 border-y border-border py-6 text-sm text-primary sm:grid-cols-3">
              <span className="flex items-center gap-2">
                <Check size={16} className="text-gold" /> Certificate included
              </span>
              <span className="flex items-center gap-2">
                <Truck size={16} className="text-gold" /> Insured delivery
              </span>
              <span className="flex items-center gap-2">
                <ShieldCheck size={16} className="text-gold" /> Lifetime care
              </span>
            </div>
            <dl className="mt-8 grid grid-cols-2 gap-5 text-sm">
              <div>
                <dt className="text-xs tracking-widest text-muted-foreground uppercase">
                  Dimensions
                </dt>
                <dd className="mt-2 text-primary">{`${product.heightInches} in H · ${product.weightKg} kg`}</dd>
              </div>
              <div>
                <dt className="text-xs tracking-widest text-muted-foreground uppercase">
                  Material
                </dt>
                <dd className="mt-2 text-primary">{product.materialType}</dd>
              </div>
            </dl>
          </div>
        </div>
        <section className="mt-24 border-t border-border pt-12">
          <p className="text-gold text-[11px] tracking-[.3em] uppercase">
            You may also like
          </p>
          <h2 className="font-display mt-3 text-4xl text-primary">
            Continue the{" "}
            <em className="text-bronze font-normal">collection.</em>
          </h2>
          <div className="mt-8 grid gap-7 sm:grid-cols-3">
            {related.map((item) => (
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
                <h3 className="font-display mt-4 text-2xl text-primary">
                  {item.name}
                </h3>
                <p className="mt-1 text-xs text-muted-foreground">
                  {item.detail}
                </p>
                <p className="mt-3 font-semibold text-primary">
                  {formatINR(item.price)}
                </p>
              </Link>
            ))}
          </div>
        </section>
      </div>
    </main>
  )
}
