"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Menu,
  X,
  ShoppingBag,
  MapPin,
  Phone,
  Mail,
} from "lucide-react";
import { Button } from "@paprflare/ui/components";

/* ==================================================================== */
/*  SHARED SITE CHROME                                                   */
/*  Navbar + Footer used on the landing page and both product pages, so  */
/*  navigation and cart state stay consistent site-wide. Links now       */
/*  point at real routes instead of hero-only in-page anchors.           */
/* ==================================================================== */

const NAV_LINKS = [
  { label: "Bronze Idols", href: "/products#bronze" },
  { label: "3D-Printed Idols", href: "/products#printed" },
  { label: "Pooja Items", href: "/products#pooja" },
  { label: "Our Craft", href: "/#craft" },
];

/* ------------------------------------------------------------------ */
/* Cart is a placeholder count here — wire to real cart state/context   */
/* when that's available. Kept as a prop with a sane default so this    */
/* component works standalone until then.                               */
/* ------------------------------------------------------------------ */

export function Navbar({ cartCount = 0 }: { cartCount?: number }) {
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-[#B8862E]/25 bg-[#FBF8F2]/95 backdrop-blur-md">
      <div className="mx-auto flex h-[76px] max-w-7xl items-center justify-between px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-full border border-[#B8862E]/50 bg-[#5C1A1B]">
            <span className="font-serif text-base text-[#D4AF37]">ॐ</span>
          </div>
          <div className="leading-tight">
            <p className="font-serif text-[18px] tracking-wide text-[#5C1A1B]">
              Triveni Arts
            </p>
            <p className="text-[9px] uppercase tracking-[0.26em] text-[#B8862E]">
              Idols cast with devotion
            </p>
          </div>
        </Link>

        <nav className="hidden items-center gap-9 md:flex">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.label}
              href={link.href}
              className="text-[13px] tracking-wide text-[#6B5A4A] transition-colors hover:text-[#5C1A1B]"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-4 md:flex">
          <Link
            href="/cart"
            aria-label={`Cart, ${cartCount} ${cartCount === 1 ? "item" : "items"}`}
            className="relative flex h-10 w-10 items-center justify-center rounded-full border border-[#B8862E]/35 text-[#5C1A1B] transition-colors hover:bg-[#F4EEE1]"
          >
            <ShoppingBag className="h-4 w-4" strokeWidth={1.5} />
            {cartCount > 0 && (
              <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#5C1A1B] px-1 text-[9px] font-medium text-[#F4EEE1]">
                {cartCount}
              </span>
            )}
          </Link>

          <Link href="/products">
            <Button className="rounded-full bg-[#5C1A1B] px-6 text-[#F4EEE1] hover:bg-[#4A1516]">
              View the Collection
            </Button>
          </Link>
        </div>

        <div className="flex items-center gap-2 md:hidden">
          <Link
            href="/cart"
            aria-label={`Cart, ${cartCount} ${cartCount === 1 ? "item" : "items"}`}
            className="relative flex h-9 w-9 items-center justify-center text-[#5C1A1B]"
          >
            <ShoppingBag className="h-5 w-5" strokeWidth={1.5} />
            {cartCount > 0 && (
              <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#5C1A1B] px-1 text-[9px] font-medium text-[#F4EEE1]">
                {cartCount}
              </span>
            )}
          </Link>
          <button
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen((v) => !v)}
            className="text-[#5C1A1B]"
          >
            {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>

      {open && (
        <div className="border-t border-[#B8862E]/20 bg-[#FBF8F2] px-6 py-5 md:hidden">
          <div className="flex flex-col gap-4">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.label}
                href={link.href}
                onClick={() => setOpen(false)}
                className="text-sm text-[#6B5A4A] hover:text-[#5C1A1B]"
              >
                {link.label}
              </Link>
            ))}
            <Link href="/products" onClick={() => setOpen(false)}>
              <Button className="mt-2 w-full rounded-full bg-[#5C1A1B] text-[#F4EEE1] hover:bg-[#4A1516]">
                View the Collection
              </Button>
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}

/* ==================================================================== */
/*  FOOTER — links now point at real routes                              */
/* ==================================================================== */

export function Footer() {
  return (
    <footer className="border-t border-[#B8862E]/20 bg-[#3D1012] pt-16 text-[#F4EEE1]">
      <div className="mx-auto max-w-7xl px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-12 pb-14 sm:grid-cols-2 lg:grid-cols-[1.3fr_0.9fr_0.9fr_1fr]">
          <div>
            <div className="mb-4 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full border border-[#D4AF37]/40 bg-[#5C1A1B]">
                <span className="font-serif text-base text-[#D4AF37]">ॐ</span>
              </div>
              <p className="font-serif text-[18px] text-[#F4EEE1]">
                Triveni Arts
              </p>
            </div>
            <p className="max-w-xs text-sm leading-6 text-[#D9C9B8]">
              Idols shaped by hand and offered in devotion — cast in bronze,
              finished with patient care, made to be welcomed into your home.
            </p>
            <div className="mt-6 flex items-center gap-4">
             {/*  <a href="#" aria-label="Instagram">
                <Instagram className="h-4 w-4 text-[#D9C9B8] hover:text-[#D4AF37]" />
              </a>
              <a href="#" aria-label="Facebook">
                <Facebook className="h-4 w-4 text-[#D9C9B8] hover:text-[#D4AF37]" />
              </a>
              <a href="#" aria-label="YouTube">
                <Youtube className="h-4 w-4 text-[#D9C9B8] hover:text-[#D4AF37]" />
              </a> */}
            </div>
          </div>

          <div>
            <p className="mb-4 text-[11px] uppercase tracking-[0.2em] text-[#D4AF37]">
              Shop
            </p>
            <ul className="space-y-3 text-sm text-[#D9C9B8]">
              <li>
                <Link href="/products#bronze" className="hover:text-[#D4AF37]">
                  Bronze idols
                </Link>
              </li>
              <li>
                <Link href="/products#printed" className="hover:text-[#D4AF37]">
                  3D-printed idols
                </Link>
              </li>
              <li>
                <Link href="/products#pooja" className="hover:text-[#D4AF37]">
                  Pooja items
                </Link>
              </li>
              <li>
                <Link href="/cart" className="hover:text-[#D4AF37]">
                  Your cart
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <p className="mb-4 text-[11px] uppercase tracking-[0.2em] text-[#D4AF37]">
              About
            </p>
            <ul className="space-y-3 text-sm text-[#D9C9B8]">
              <li>
                <Link href="/#craft" className="hover:text-[#D4AF37]">
                  Our craft
                </Link>
              </li>
              <li>
                <Link href="/#artisans" className="hover:text-[#D4AF37]">
                  The artisans
                </Link>
              </li>
              <li>
                <Link href="/care" className="hover:text-[#D4AF37]">
                  Care & consecration
                </Link>
              </li>
              <li>
                <Link href="/shipping" className="hover:text-[#D4AF37]">
                  Shipping & returns
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <p className="mb-4 text-[11px] uppercase tracking-[0.2em] text-[#D4AF37]">
              Reach the workshop
            </p>
            <ul className="space-y-3 text-sm text-[#D9C9B8]">
              <li className="flex items-start gap-2">
                <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#D4AF37]" />
                Swamimalai, Thanjavur, Tamil Nadu
              </li>
              <li className="flex items-center gap-2">
                <Phone className="h-3.5 w-3.5 shrink-0 text-[#D4AF37]" />
                +91 98765 43210
              </li>
              <li className="flex items-center gap-2">
                <Mail className="h-3.5 w-3.5 shrink-0 text-[#D4AF37]" />
                hello@triveniarts.in
              </li>
            </ul>
          </div>
        </div>

        <div className="flex flex-col items-center justify-between gap-4 border-t border-[#D4AF37]/15 py-6 sm:flex-row">
          <p className="text-[11px] uppercase tracking-[0.14em] text-[#B8A48F]">
            © {new Date().getFullYear()} Triveni Arts. All rights reserved.
          </p>
          <p className="text-[11px] uppercase tracking-[0.14em] text-[#B8A48F]">
            Shaped by hand, offered with devotion.
          </p>
        </div>
      </div>
    </footer>
  );
}
