"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect } from "react";
import { useCart } from "@/components/CartProvider";
import { BRAND } from "@/lib/catalog";

export function CartDrawer() {
  const {
    items,
    totalItems,
    subtotalInr,
    isDrawerOpen,
    closeDrawer,
    updateQuantity,
    removeItem,
  } = useCart();

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeDrawer();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [closeDrawer]);

  return (
    <>
      <div
        onClick={closeDrawer}
        aria-hidden="true"
        className={`fixed inset-0 z-50 bg-inverse-surface/45 transition-opacity duration-200 ${
          isDrawerOpen ? "opacity-100" : "opacity-0 pointer-events-none"
        }`}
      />

      <aside
        aria-label="Workshop bag drawer"
        className={`fixed top-0 bottom-0 right-0 w-[90vw] max-w-[400px] z-50 bg-surface shadow-[0_12px_32px_-4px_rgba(45,41,36,0.2)] transition-transform duration-300 ease-out flex flex-col pt-safe pb-safe ${
          isDrawerOpen ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <div className="h-16 px-5 flex items-center justify-between border-b border-outline-variant/30 bg-surface-container-lowest">
          <div className="flex items-baseline gap-2">
            <h2 className="font-headline-sm text-headline-sm text-on-surface font-bold">
              Workshop Bag
            </h2>
            <span className="font-label-sm text-label-sm uppercase tracking-wider text-secondary">
              {totalItems} {totalItems === 1 ? "Item" : "Items"}
            </span>
          </div>
          <button
            type="button"
            aria-label="Close bag"
            onClick={closeDrawer}
            className="w-10 h-10 -mr-2 flex items-center justify-center text-on-surface-variant hover:text-on-surface"
          >
            <svg
              className="w-5 h-5"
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

        <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-3">
          {items.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center text-center py-12 gap-4">
              <p className="font-headline-sm text-headline-sm text-on-surface">
                Your bag is empty
              </p>
              <p className="font-body-sm text-body-sm text-on-surface-variant max-w-xs">
                Explore our Small (14 cm) and Medium (50 cm) handcrafted teak
                &amp; beech parallettes.
              </p>
              <Link
                href="/products/medium-parallettes"
                onClick={closeDrawer}
                className="px-5 py-2.5 rounded-xl bg-primary text-on-primary font-label-md text-label-md"
              >
                Explore Parallettes
              </Link>
            </div>
          ) : (
            items.map((item) => (
              <div
                key={item.variantId}
                className="bg-surface-container-lowest rounded-xl p-3.5 border border-outline-variant/40 flex gap-3"
              >
                <div className="relative w-20 h-20 rounded-lg overflow-hidden bg-surface-container shrink-0">
                  <Image
                    src={item.image}
                    alt={item.name}
                    fill
                    sizes="80px"
                    className="object-cover"
                  />
                </div>
                <div className="flex-1 min-w-0 flex flex-col justify-between">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <Link
                        href={`/products/${item.slug}`}
                        onClick={closeDrawer}
                        className="font-label-lg text-label-lg text-on-surface font-bold hover:text-primary truncate block"
                      >
                        {item.name}
                      </Link>
                      <span className="font-body-sm text-body-sm text-on-surface-variant block">
                        {item.dimensionsLabel} • Ø {item.gripDiameterCm} cm
                      </span>
                    </div>
                    <button
                      type="button"
                      aria-label={`Remove ${item.name}`}
                      onClick={() => removeItem(item.variantId)}
                      className="text-outline hover:text-error p-1 shrink-0"
                    >
                      <svg
                        className="w-4 h-4"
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

                  <div className="flex items-center justify-between pt-2">
                    <span className="font-label-lg text-label-lg text-primary font-bold">
                      ₹{(item.priceInr * item.quantity).toLocaleString("en-IN")}
                    </span>
                    <div className="flex items-center bg-surface-container rounded-lg p-0.5">
                      <button
                        type="button"
                        aria-label="Decrease quantity"
                        onClick={() => updateQuantity(item.variantId, -1)}
                        className="w-7 h-7 flex items-center justify-center rounded-md bg-surface-container-lowest text-on-surface hover:text-primary font-bold"
                      >
                        −
                      </button>
                      <span className="w-7 text-center font-label-md text-label-md text-on-surface font-semibold">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        aria-label="Increase quantity"
                        onClick={() => updateQuantity(item.variantId, 1)}
                        className="w-7 h-7 flex items-center justify-center rounded-md bg-surface-container-lowest text-on-surface hover:text-primary font-bold"
                      >
                        +
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {items.length > 0 && (
          <div className="p-4 border-t border-outline-variant/30 bg-surface-container-lowest flex flex-col gap-3">
            <div className="flex items-baseline justify-between">
              <span className="font-body-md text-body-md text-on-surface-variant">
                Subtotal
              </span>
              <span className="font-headline-md text-headline-md text-on-surface font-bold">
                ₹{subtotalInr.toLocaleString("en-IN")}
              </span>
            </div>
            <p className="font-body-sm text-body-sm text-on-surface-variant">
              {BRAND.shippingPolicySummary}. {BRAND.dispatchLabel}.
            </p>
            <Link
              href="/checkout"
              onClick={closeDrawer}
              className="w-full py-3.5 px-5 rounded-xl bg-on-surface hover:bg-primary text-surface font-label-lg text-label-lg font-bold flex items-center justify-center gap-2 transition-colors shadow-md"
            >
              <span>Proceed to Checkout</span>
              <span aria-hidden="true">→</span>
            </Link>
          </div>
        )}
      </aside>
    </>
  );
}
