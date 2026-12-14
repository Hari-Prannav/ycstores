"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCart } from "@/components/CartProvider";
import { BRAND, buildWhatsAppUrl, type CatalogProduct } from "@/lib/catalog";

export function ProductDetailView({
  products,
  initialSlug,
}: {
  products: CatalogProduct[];
  initialSlug: string;
}) {
  const router = useRouter();
  const { addItem, closeDrawer } = useCart();

  const [activeSlug, setActiveSlug] = useState(initialSlug);
  const [slideIndex, setSlideIndex] = useState(0);

  const product =
    products.find((p) => p.slug === activeSlug) ?? products[0];
  const variant = product.variants[0];
  const images =
    product.images.length > 0
      ? product.images
      : ["/images/medium-pair-sand.jpeg"];

  const safeSlideIndex = slideIndex < images.length ? slideIndex : 0;
  const dimLabel = `${variant.lengthCm} × ${variant.widthCm} × ${variant.heightCm} cm`;

  const handleModelSwitch = (slug: string) => {
    setActiveSlug(slug);
    setSlideIndex(0);
    if (typeof window !== "undefined") {
      window.history.replaceState(null, "", `/products/${slug}`);
    }
  };

  const buildCartPayload = () => ({
    variantId: variant.id,
    slug: product.slug,
    sku: variant.sku,
    name: product.name,
    variantLabel: variant.label,
    priceInr: variant.priceInr,
    image: images[0],
    dimensionsLabel: dimLabel,
    gripDiameterCm: variant.gripDiameterCm,
  });

  const handleAddToBag = () => {
    addItem(buildCartPayload(), 1, { openDrawer: true });
  };

  const handleBuyNow = () => {
    closeDrawer();
    addItem(buildCartPayload(), 1, { openDrawer: false });
    router.push("/checkout");
  };

  return (
    <div className="max-w-[1200px] mx-auto w-full pb-32 md:pb-16">
      {/* Breadcrumb */}
      <div className="px-4 md:px-10 py-3 flex items-center justify-between">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-on-surface-variant hover:text-primary transition-colors font-label-md text-label-md"
        >
          <span aria-hidden="true">←</span>
          <span>Back to Storefront</span>
        </Link>
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-secondary-container text-on-secondary-container font-label-sm text-label-sm uppercase tracking-wider font-semibold">
          Ready &amp; Made-to-Order
        </span>
      </div>

      {/* Main Responsive Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 px-4 md:px-10">
        {/* Left: Product Gallery */}
        <section className="lg:col-span-6 flex flex-col gap-3">
          <div className="relative w-full aspect-[4/3] rounded-xl overflow-hidden bg-surface-container shadow-sm border border-outline-variant/30">
            {images.map((img, idx) => (
              <Image
                key={`${product.slug}-${img}-${idx}`}
                src={img}
                alt={`${product.name} — view ${idx + 1}`}
                fill
                priority={idx === 0}
                sizes="(max-width: 1024px) 100vw, 50vw"
                className={`object-cover transition-opacity duration-200 ${
                  idx === safeSlideIndex
                    ? "opacity-100"
                    : "opacity-0 pointer-events-none"
                }`}
              />
            ))}
            <div className="absolute bottom-3 left-3 bg-inverse-surface/85 px-2.5 py-1 rounded-lg text-inverse-on-surface font-label-sm text-label-sm">
              {variant.lengthCm} cm Handcrafted Pair
            </div>
            <div className="absolute bottom-3 right-3 bg-inverse-surface/85 px-2.5 py-1 rounded-full text-inverse-on-surface font-label-sm text-label-sm font-semibold">
              {safeSlideIndex + 1} / {images.length}
            </div>
          </div>

          <div className="flex items-center gap-2.5 overflow-x-auto pb-1">
            {images.map((img, idx) => {
              const active = idx === safeSlideIndex;
              return (
                <button
                  key={`${img}-${idx}`}
                  type="button"
                  onClick={() => setSlideIndex(idx)}
                  aria-label={`View photo ${idx + 1}`}
                  className={`relative flex-shrink-0 w-20 h-16 rounded-lg overflow-hidden bg-surface-container p-0.5 transition-all ${
                    active
                      ? "opacity-100 ring-2 ring-primary"
                      : "opacity-55 hover:opacity-100"
                  }`}
                >
                  <Image
                    src={img}
                    alt=""
                    fill
                    sizes="80px"
                    className="object-cover rounded"
                  />
                </button>
              );
            })}
          </div>
        </section>

        {/* Right: Title, Switcher, CTA & Specs */}
        <section className="lg:col-span-6 flex flex-col gap-5">
          <div>
            <div className="flex items-center gap-2 mb-1.5 flex-wrap">
              <span className="px-2.5 py-0.5 rounded-full bg-tertiary-fixed text-on-tertiary-fixed font-label-sm text-label-sm uppercase font-bold tracking-wider">
                {product.finish}
              </span>
              <span className="font-label-md text-label-md text-on-surface-variant">
                {product.woodBase} bases • {product.woodHandle} handles
              </span>
            </div>

            <h1 className="font-headline-lg-mobile md:font-headline-lg text-headline-lg-mobile md:text-headline-lg text-on-surface font-semibold tracking-tight">
              {product.name}
            </h1>

            <p className="font-body-md text-body-md text-on-surface-variant mt-2 leading-relaxed">
              {product.description}
            </p>
          </div>

          {/* Model Segmented Switcher */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="font-label-lg text-label-lg text-on-surface font-bold">
                Select Apparatus Size
              </span>
              <span className="font-label-md text-label-md text-primary font-semibold">
                {variant.lengthCm} cm Pair
              </span>
            </div>

            <div className="p-1.5 rounded-xl bg-surface-container grid grid-cols-2 gap-1.5">
              {products.map((p) => {
                const v = p.variants[0];
                const isSelected = p.slug === product.slug;
                const isMed = p.slug.includes("medium");
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => handleModelSwitch(p.slug)}
                    className={`py-2.5 px-3 rounded-lg flex flex-col items-center justify-center transition-all ${
                      isSelected
                        ? "bg-surface-container-lowest shadow-sm text-on-surface border border-outline-variant/40"
                        : "hover:bg-surface-container-low text-on-surface-variant"
                    }`}
                  >
                    <div className="flex items-center gap-1.5">
                      <span className="font-label-lg text-label-lg font-bold">
                        {isMed ? "Medium" : "Small"}
                      </span>
                      <span
                        className={`px-1.5 py-0.5 rounded-full font-label-sm text-label-sm font-bold ${
                          isSelected
                            ? "bg-primary/10 text-primary"
                            : "bg-surface-variant text-on-surface"
                        }`}
                      >
                        {v.lengthCm} cm
                      </span>
                    </div>
                    <span
                      className={`font-headline-sm text-headline-sm font-bold mt-0.5 ${
                        isSelected ? "text-primary" : "text-on-surface"
                      }`}
                    >
                      ₹{v.priceInr.toLocaleString("en-IN")}
                    </span>
                    <span className="font-label-sm text-label-sm text-on-surface-variant">
                      {isMed ? "Planche & L-Sits" : "Travel & Handstands"}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Dispatch & SLA Card */}
          <div className="p-3.5 rounded-xl bg-surface-container-low border border-outline-variant/30 flex items-start gap-3">
            <span className="w-2.5 h-2.5 rounded-full bg-primary animate-pulse mt-1.5 shrink-0" />
            <div className="flex flex-col">
              <span className="font-label-md text-label-md text-on-surface font-bold">
                Dispatch: 2–4 Days (Ready Stock) / {product.dispatchDaysMin}–
                {product.dispatchDaysMax} Days (Made-to-Order)
              </span>
              <p className="font-body-sm text-body-sm text-on-surface-variant mt-0.5">
                {BRAND.shippingPolicySummary}. {BRAND.codPolicySummary}.
              </p>
            </div>
          </div>

          {/* Primary CTAs */}
          <div className="flex flex-col gap-2.5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={handleAddToBag}
                className="w-full py-3.5 px-5 rounded-xl bg-inverse-surface text-inverse-on-surface hover:bg-on-surface font-label-lg text-label-lg font-bold flex items-center justify-center gap-2 shadow-md transition-colors"
              >
                <span>Add to Bag</span>
              </button>
              <button
                type="button"
                onClick={handleBuyNow}
                className="w-full py-3.5 px-5 rounded-xl bg-primary text-on-primary hover:brightness-105 font-label-lg text-label-lg font-bold flex items-center justify-between shadow-md transition-all"
              >
                <span>Buy Now</span>
                <span>₹{variant.priceInr.toLocaleString("en-IN")} →</span>
              </button>
            </div>

            <div className="flex items-center justify-center gap-3 py-1 flex-wrap">
              <span className="font-label-sm text-label-sm text-on-surface-variant">
                Pay via UPI (Online) or COD
              </span>
              <span className="text-outline" aria-hidden="true">
                •
              </span>
              <span className="font-label-sm text-label-sm text-on-surface-variant">
                {product.loadLimitKg} kg Tested Stability
              </span>
            </div>
          </div>

          {/* Quick Spec Row */}
          <div className="grid grid-cols-2 gap-2.5">
            <div className="p-3 rounded-xl bg-surface-container-low border border-outline-variant/25">
              <span className="font-label-sm text-label-sm text-on-surface-variant block uppercase">
                Grip Diameter
              </span>
              <span className="font-label-lg text-label-lg text-on-surface font-bold">
                Ø {variant.gripDiameterCm} cm Beech
              </span>
            </div>
            <div className="p-3 rounded-xl bg-surface-container-low border border-outline-variant/25">
              <span className="font-label-sm text-label-sm text-on-surface-variant block uppercase">
                Dynamic Load
              </span>
              <span className="font-label-lg text-label-lg text-tertiary font-bold">
                {product.loadLimitKg} kg Tested
              </span>
            </div>
          </div>

          {/* Dark Specs Matrix */}
          <div className="rounded-xl bg-inverse-surface text-inverse-on-surface p-5 shadow-lg">
            <div className="mb-3">
              <span className="font-label-sm text-label-sm uppercase tracking-widest text-primary-fixed-dim font-bold">
                Artisanal Engineering
              </span>
              <h2 className="font-headline-sm text-headline-sm text-inverse-on-surface font-bold">
                Woodcraft Specs Matrix
              </h2>
            </div>

            <div className="space-y-2.5 font-body-sm text-body-sm">
              <div className="flex items-center justify-between py-2 border-b border-inverse-on-surface/10">
                <span className="text-inverse-on-surface/75">
                  Overall Dimensions
                </span>
                <span className="font-label-lg text-label-lg font-semibold">
                  {dimLabel}
                </span>
              </div>
              <div className="flex items-center justify-between py-2 border-b border-inverse-on-surface/10">
                <span className="text-inverse-on-surface/75">
                  Handle Timber
                </span>
                <span className="font-label-lg text-label-lg font-semibold">
                  {product.woodHandle} (Ø {variant.gripDiameterCm} cm)
                </span>
              </div>
              <div className="flex items-center justify-between py-2 border-b border-inverse-on-surface/10">
                <span className="text-inverse-on-surface/75">Base Timber</span>
                <span className="font-label-lg text-label-lg font-semibold">
                  {product.woodBase}
                </span>
              </div>
              <div className="flex items-center justify-between py-2 border-b border-inverse-on-surface/10">
                <span className="text-inverse-on-surface/75">Finish</span>
                <span className="font-label-lg text-label-lg font-semibold">
                  {product.finish}
                </span>
              </div>
              <div className="flex items-center justify-between py-2 border-b border-inverse-on-surface/10">
                <span className="text-inverse-on-surface/75">
                  Static Load Warranty
                </span>
                <span className="font-label-lg text-label-lg font-semibold">
                  {product.loadLimitKg} kg Static Load (6 Months)
                </span>
              </div>
              <div className="flex items-center justify-between py-2 border-b border-inverse-on-surface/10">
                <span className="text-inverse-on-surface/75">
                  Country of Origin
                </span>
                <span className="font-label-lg text-label-lg font-semibold">
                  India
                </span>
              </div>
              <div className="flex items-center justify-between py-2">
                <span className="text-inverse-on-surface/75">
                  Manufactured At
                </span>
                <span className="font-label-lg text-label-lg font-semibold">
                  Bengaluru, Karnataka
                </span>
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-inverse-on-surface/10">
              <Link
                href="/specs"
                className="w-full py-2.5 px-3 rounded-lg bg-inverse-on-surface/10 hover:bg-inverse-on-surface/15 transition-colors flex items-center justify-between text-inverse-on-surface font-label-md text-label-md font-semibold"
              >
                <span>Full Specs &amp; Craftsmanship Guide</span>
                <span aria-hidden="true">→</span>
              </Link>
            </div>
          </div>

          {/* Maker Inquiry */}
          <div className="p-4 rounded-xl bg-surface-container-low border border-outline-variant/30 flex flex-col gap-3">
            <div>
              <h3 className="font-headline-sm text-headline-sm text-on-surface font-semibold">
                Questions Before Ordering?
              </h3>
              <p className="font-body-sm text-body-sm text-on-surface-variant mt-0.5">
                Message {BRAND.displayName} directly for sizing advice or bulk
                gym inquiries.
              </p>
            </div>
            <a
              href={buildWhatsAppUrl(
                `Hi YCSTORES, I have a question about the ${product.name} (₹${variant.priceInr}).`
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full py-2.5 px-4 rounded-lg bg-surface-container hover:bg-surface-container-high transition-colors font-label-md text-label-md font-bold flex items-center justify-center gap-2 text-on-surface"
            >
              <span className="w-2 h-2 rounded-full bg-whatsapp" />
              <span>WhatsApp Maker Desk: {BRAND.phoneE164}</span>
            </a>
          </div>
        </section>
      </div>

      {/* Sticky Mobile Conversion Bar */}
      <aside className="md:hidden fixed bottom-0 inset-x-0 z-30 bg-surface/98 p-3.5 pb-safe shadow-[0_-4px_20px_rgba(45,41,36,0.08)] border-t border-outline-variant/30 flex items-center justify-between gap-3">
        <div className="flex flex-col min-w-0">
          <span className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider truncate font-semibold">
            {product.name}
          </span>
          <div className="flex items-baseline gap-1.5">
            <span className="font-headline-md text-headline-md text-primary font-bold">
              ₹{variant.priceInr.toLocaleString("en-IN")}
            </span>
            <span className="font-label-sm text-label-sm text-on-surface-variant">
              + Delivery
            </span>
          </div>
        </div>
        <button
          type="button"
          onClick={handleAddToBag}
          className="flex-shrink-0 py-3 px-5 rounded-xl bg-inverse-surface text-inverse-on-surface hover:bg-on-surface font-label-lg text-label-lg font-bold shadow-md"
        >
          Add to Bag
        </button>
      </aside>
    </div>
  );
}
