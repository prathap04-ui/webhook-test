import Link from "next/link"
export function SimplePage({
  eyebrow,
  title,
  body,
  links = [],
}: {
  eyebrow: string
  title: string
  body: string
  links?: { href: string; label: string }[]
}) {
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
            The collection
          </Link>
        </div>
      </header>
      <div className="mx-auto max-w-3xl px-5 py-20 lg:px-10">
        <p className="text-gold text-[11px] tracking-[.3em] uppercase">
          {eyebrow}
        </p>
        <h1 className="font-display mt-4 text-6xl leading-none text-primary">
          {title}
        </h1>
        <p className="mt-8 text-base leading-8 text-muted-foreground">{body}</p>
        <div className="mt-10 flex flex-wrap gap-4">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="bg-primary px-6 py-4 text-xs font-semibold tracking-widest text-primary-foreground uppercase"
            >
              {link.label}
            </Link>
          ))}
        </div>
      </div>
    </main>
  )
}
