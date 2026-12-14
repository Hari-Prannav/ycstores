"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { BRAND } from "@/lib/catalog";
import { useCart } from "@/components/CartProvider";

const NAV_LINKS = [
  { href: "/", label: "Products / Home" },
  { href: "/specs", label: "Specs & Craftsmanship Guide" },
  { href: "/track", label: "Track Order" },
  { href: "/#contact-maker", label: "Contact Maker" },
];

export function Header() {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const { totalItems, openDrawer } = useCart();

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setDrawerOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  return (
    <>
      <header className="print:hidden fixed top-0 inset-x-0 z-40 bg-surface/95 shadow-[0_1px_8px_rgba(0,0,0,0.03)] pt-safe border-b border-outline-variant/30">
        <div className="max-w-[1200px] mx-auto h-16 px-4 md:px-6 flex items-center justify-between">
          <div className="flex items-center gap-6">
            <button
              type="button"
              aria-label="Open navigation menu"
              aria-expanded={drawerOpen}
              onClick={() => setDrawerOpen(true)}
              className="md:hidden w-11 h-11 -ml-2 flex items-center justify-center text-on-surface hover:text-primary transition-colors"
            >
              <svg
                className="w-6 h-6"
                fill="none"
                stroke="currentColor"
                strokeWidth={1.8}
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M4 6h16M4 12h16M4 18h16"
                />
              </svg>
            </button>

            <Link
              href="/"
              className="font-headline-sm text-headline-sm tracking-[0.18em] uppercase text-on-surface font-bold"
            >
              {BRAND.name}
            </Link>
          </div>

          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-7"
          >
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="font-label-lg text-label-lg text-on-surface-variant hover:text-primary transition-colors"
              >
                {link.label}
              </Link>
            ))}
          </nav>

          <button
            type="button"
            onClick={openDrawer}
            aria-label={`Open shopping bag (${totalItems} items)`}
            className="w-11 h-11 -mr-2 flex items-center justify-center relative text-on-surface hover:text-primary transition-colors"
          >
            <svg
              className="w-6 h-6"
              fill="none"
              stroke="currentColor"
              strokeWidth={1.8}
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"
              />
            </svg>
            {totalItems > 0 && (
              <span className="absolute top-1.5 right-1.5 min-w-[18px] h-[18px] px-1 bg-primary text-on-primary font-label-sm text-label-sm rounded-full flex items-center justify-center leading-none ring-2 ring-surface">
                {totalItems}
              </span>
            )}
          </button>
        </div>
      </header>

      <div
        onClick={() => setDrawerOpen(false)}
        className={`fixed inset-0 z-50 bg-inverse-surface/45 transition-opacity duration-200 md:hidden ${
          drawerOpen ? "opacity-100" : "opacity-0 pointer-events-none"
        }`}
        aria-hidden="true"
      />

      <aside
        aria-label="Mobile navigation"
        className={`fixed top-0 bottom-0 left-0 w-[82vw] max-w-[320px] z-50 bg-surface-container-lowest shadow-[0_12px_32px_-4px_rgba(45,41,36,0.12)] transition-transform duration-300 ease-out flex flex-col justify-between pt-safe pb-safe md:hidden ${
          drawerOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex flex-col">
          <div className="h-16 px-5 flex items-center justify-between border-b border-outline-variant/30">
            <span className="font-headline-sm text-headline-sm tracking-[0.14em] uppercase text-on-surface font-bold">
              {BRAND.name}
            </span>
            <button
              type="button"
              aria-label="Close navigation menu"
              onClick={() => setDrawerOpen(false)}
              className="w-11 h-11 -mr-2 flex items-center justify-center text-on-surface-variant hover:text-on-surface"
            >
              <svg
                className="w-6 h-6"
                fill="none"
                stroke="currentColor"
                strokeWidth={1.8}
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </button>
          </div>

          <nav className="flex flex-col px-4 py-space-md gap-space-xs">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setDrawerOpen(false)}
                className="flex items-center px-4 py-3 rounded-lg text-on-surface hover:bg-surface-container transition-colors font-label-lg text-label-lg"
              >
                {link.label}
              </Link>
            ))}
          </nav>
        </div>

        <div className="p-space-md bg-surface-container-low mx-4 mb-4 rounded-xl flex flex-col gap-space-xs border border-outline-variant/30">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-primary animate-pulse" />
            <span className="font-label-sm text-label-sm uppercase tracking-wider text-on-surface-variant">
              Ready Stock &amp; Made to Order
            </span>
          </div>
          <p className="font-body-sm text-body-sm text-on-surface-variant leading-relaxed">
            Natural timber calisthenics equipment. {BRAND.dispatchLabel}.
          </p>
          <a
            href={`tel:${BRAND.phone}`}
            className="font-label-md text-label-md text-primary pt-1 font-semibold"
          >
            {BRAND.phoneE164}
          </a>
        </div>
      </aside>
    </>
  );
}
