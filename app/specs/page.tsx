import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { SpecsMatrix } from "@/components/SpecsMatrix";
import { BRAND, buildWhatsAppUrl, getCatalogProducts } from "@/lib/catalog";

export const metadata: Metadata = {
  title: "Specs & Craftsmanship Guide",
  description:
    "Dimensions, timber engineering, circular mortise joinery, and 15–18 day dispatch workflow for Ycstores wooden parallettes.",
};

const WORKFLOW_STEPS = [
  {
    step: 1,
    title: "Timber Selection & Grain Alignment",
    days: "Days 1–4",
    desc: "Teak base slabs and beech dowels are inspected for grain linearity and moisture stability to meet our 100 kg tested load standard.",
  },
  {
    step: 2,
    title: "Mortise Boring & Friction Fit",
    days: "Days 5–9",
    desc: "Precision-bored circular mortises anchor the beech handle directly into solid teak bases without loose bracket hardware.",
  },
  {
    step: 3,
    title: "Progressive Hand Sanding",
    days: "Days 10–14",
    desc: "Handles are hand-sanded smooth while keeping the beech wood pores open so palms stay dry and grippy.",
  },
  {
    step: 4,
    title: "Rubber Base Fit & Dispatch",
    days: "Days 15–18",
    desc: "Anti-slip rubber pads are fitted to the underside, each pair passes a final stability check, and your parcel ships via our delivery partner.",
  },
];

export default async function SpecsPage() {
  const products = await getCatalogProducts();

  return (
    <div className="max-w-[1200px] mx-auto w-full px-4 md:px-10 py-8 pb-24 flex flex-col gap-10">
      {/* Page Header */}
      <section className="flex flex-col gap-2 max-w-2xl">
        <div className="inline-flex items-center gap-2 self-start px-3 py-1 rounded-full bg-surface-container text-on-surface-variant">
          <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
          <span className="font-label-sm text-label-sm uppercase tracking-wider font-semibold">
            {BRAND.displayName} Engineering Spec
          </span>
        </div>
        <h1 className="font-display-lg-mobile md:font-display-lg text-display-lg-mobile md:text-display-lg text-on-surface">
          Specs &amp; Craftsmanship Guide
        </h1>
        <p className="font-body-md text-body-md text-on-surface-variant leading-relaxed">
          Joinery and timber choices behind {BRAND.displayName} parallettes—built
          with solid teak wood bases, natural beech handles, and {BRAND.loadLimitKg} kg
          tested load stability.
        </p>
      </section>

      {/* Interactive Dimensional Matrix */}
      <SpecsMatrix products={products} />

      {/* Joinery & Material Architecture */}
      <section className="bg-inverse-surface text-inverse-on-surface rounded-xl p-5 md:p-8 shadow-lg flex flex-col gap-6 relative overflow-hidden">
        <div className="flex flex-col gap-1.5 max-w-xl">
          <span className="font-label-sm text-label-sm tracking-[0.2em] uppercase text-inverse-primary font-bold">
            Engineering Deep Dive
          </span>
          <h2 className="font-headline-lg-mobile md:font-headline-lg text-headline-lg-mobile md:text-headline-lg text-inverse-on-surface">
            Joinery &amp; Material Architecture
          </h2>
          <p className="font-body-sm md:font-body-md text-body-sm md:text-body-md text-secondary-fixed-dim leading-relaxed">
            Calisthenics shifts lateral and rotational torque on every hold. We
            pair dense teak end-blocks with lathe-turned beech dowels so loads
            transfer straight into the floor.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="bg-surface-container-highest/10 rounded-xl overflow-hidden flex flex-col">
            <div className="relative w-full h-56">
              <Image
                src="/images/hero-workshop.jpeg"
                alt="Timber joinery cross-section showing circular mortise fit"
                fill
                sizes="(max-width: 768px) 100vw, 50vw"
                className="object-cover"
              />
            </div>
            <div className="p-4 flex flex-col gap-2">
              <div className="flex items-baseline justify-between gap-2">
                <h3 className="font-headline-sm text-headline-sm text-inverse-on-surface">
                  Circular Mortise Fit
                </h3>
                <span className="font-label-sm text-label-sm text-inverse-primary uppercase tracking-widest font-semibold">
                  Zero Wobble
                </span>
              </div>
              <p className="font-body-sm text-body-sm text-secondary-fixed-dim leading-relaxed">
                Continuous beech dowels seat deeply into precision-bored teak
                risers, spreading load evenly without exposed brackets.
              </p>
            </div>
          </div>

          <div className="bg-surface-container-highest/10 rounded-xl overflow-hidden flex flex-col">
            <div className="relative w-full h-56">
              <Image
                src="/images/joinery-mortise.jpeg"
                alt="Handcrafted natural timber parallette detailing"
                fill
                sizes="(max-width: 768px) 100vw, 50vw"
                className="object-cover"
              />
            </div>
            <div className="p-4 flex flex-col gap-2">
              <div className="flex items-baseline justify-between gap-2">
                <h3 className="font-headline-sm text-headline-sm text-inverse-on-surface">
                  Breathable Natural Beech Grip
                </h3>
                <span className="font-label-sm text-label-sm text-inverse-primary uppercase tracking-widest font-semibold">
                  Sweat-Friendly
                </span>
              </div>
              <p className="font-body-sm text-body-sm text-secondary-fixed-dim leading-relaxed">
                No thick plastic lacquer coating—the natural beech grain absorbs
                moisture during high-rep sets and handstand holds.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 15-18 Day Workflow */}
      <section className="flex flex-col gap-5">
        <div className="flex flex-col gap-1">
          <span className="font-label-sm text-label-sm uppercase tracking-widest text-primary font-semibold">
            Workshop Cadence
          </span>
          <h2 className="font-headline-md text-headline-md text-on-surface">
            The 15–18 Day Dispatch Workflow
          </h2>
          <p className="font-body-md text-body-md text-on-surface-variant max-w-2xl">
            We keep both ready stock and made-to-order builds so every pair
            receives thorough finishing and quality inspection before dispatch.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {WORKFLOW_STEPS.map((item) => (
            <div
              key={item.step}
              className="flex gap-3.5 bg-surface-container-lowest p-4 rounded-xl shadow-sm border border-outline-variant/30"
            >
              <div className="w-9 h-9 rounded-full bg-primary-fixed text-on-primary-fixed flex items-center justify-center font-headline-sm text-headline-sm font-bold shrink-0">
                {item.step}
              </div>
              <div className="flex flex-col gap-1 min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-label-lg text-label-lg text-on-surface font-bold">
                    {item.title}
                  </span>
                  <span className="font-label-sm text-label-sm text-outline shrink-0">
                    {item.days}
                  </span>
                </div>
                <p className="font-body-sm text-body-sm text-on-surface-variant leading-relaxed">
                  {item.desc}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Maker Consultation Banner */}
      <section className="bg-primary text-on-primary rounded-xl p-6 md:p-8 flex flex-col md:flex-row md:items-center justify-between gap-5 shadow-lg">
        <div className="flex flex-col gap-1.5 max-w-lg">
          <span className="font-label-sm text-label-sm uppercase tracking-widest font-bold text-primary-fixed">
            Direct Workshop Access
          </span>
          <h2 className="font-headline-lg-mobile text-headline-lg-mobile font-semibold leading-tight">
            Questions About Sizing or Bulk Studio Orders?
          </h2>
          <p className="font-body-sm text-body-sm text-primary-fixed leading-relaxed">
            Message us on WhatsApp or explore the Small (₹649) and Medium
            (₹1,299) pairs directly.
          </p>
        </div>
        <div className="flex flex-col sm:flex-row gap-3 shrink-0">
          <a
            href={buildWhatsAppUrl(
              "Hello YCSTORES, I have a question regarding the parallette specs."
            )}
            target="_blank"
            rel="noopener noreferrer"
            className="px-5 py-3 bg-surface-container-lowest text-primary rounded-lg font-label-lg text-label-lg font-bold text-center"
          >
            WhatsApp Maker
          </a>
          <Link
            href="/products/medium-parallettes"
            className="px-5 py-3 bg-primary-container text-on-primary rounded-lg font-label-lg text-label-lg font-semibold text-center"
          >
            Shop Parallettes →
          </Link>
        </div>
      </section>
    </div>
  );
}
