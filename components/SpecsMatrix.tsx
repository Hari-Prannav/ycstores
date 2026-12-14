"use client";

import { useState } from "react";
import Link from "next/link";
import type { CatalogProduct } from "@/lib/catalog";

export function SpecsMatrix({ products }: { products: CatalogProduct[] }) {
  const [selectedSlug, setSelectedSlug] = useState<string>(
    products[0]?.slug ?? "small-parallettes"
  );

  const selected =
    products.find((p) => p.slug === selectedSlug) ?? products[0];
  const variant = selected.variants[0];
  const isSmall = selected.slug.includes("small");

  return (
    <div className="bg-surface-container-lowest rounded-xl p-4 md:p-6 shadow-sm border border-outline-variant/40 flex flex-col gap-5">
      <div className="flex items-center justify-between">
        <div>
          <span className="font-label-sm text-label-sm uppercase tracking-widest text-primary font-semibold">
            Tale of the Tape
          </span>
          <h2 className="font-headline-sm text-headline-sm text-on-surface">
            Dimensional Matrix
          </h2>
        </div>
        <span className="font-label-sm text-label-sm text-tertiary font-bold bg-tertiary-fixed px-2.5 py-1 rounded-full">
          100 kg Tested
        </span>
      </div>

      {/* Segmented Model Toggle */}
      <div className="grid grid-cols-2 p-1 bg-surface-container rounded-lg gap-1">
        {products.map((p) => {
          const v = p.variants[0];
          const active = p.slug === selected.slug;
          const shortLabel = p.slug.includes("small")
            ? "Small Model"
            : "Medium Model";
          return (
            <button
              key={p.id}
              type="button"
              onClick={() => setSelectedSlug(p.slug)}
              className={`py-2.5 px-3 rounded-md font-label-md text-label-md transition-all flex items-center justify-center gap-1.5 ${
                active
                  ? "bg-surface-container-lowest text-on-surface shadow-sm font-bold"
                  : "text-on-surface-variant hover:text-on-surface"
              }`}
            >
              <span>{shortLabel}</span>
              <span className="text-primary font-bold">
                ₹{v.priceInr.toLocaleString("en-IN")}
              </span>
            </button>
          );
        })}
      </div>

      {/* Active Spec Card */}
      <div className="bg-surface-container-low rounded-lg p-4 flex flex-col gap-3">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div>
            <h3 className="font-headline-sm text-headline-sm text-on-surface font-bold">
              {selected.name}
            </h3>
            <span className="font-label-md text-label-md text-primary font-semibold">
              ₹{variant.priceInr.toLocaleString("en-IN")} • Pair of Two (Shipping
              Extra)
            </span>
          </div>
          <span className="px-2.5 py-1 rounded-full bg-surface-container-highest text-on-surface font-label-sm text-label-sm uppercase tracking-wide">
            {isSmall ? "Handstand & Travel" : "Planche & HSPU"}
          </span>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
          <div className="bg-surface-container-lowest p-3 rounded-lg">
            <span className="font-label-sm text-label-sm text-outline uppercase tracking-wider block">
              Dimensions
            </span>
            <span className="font-label-lg text-label-lg text-on-surface font-bold mt-0.5 block">
              {variant.lengthCm} × {variant.widthCm} × {variant.heightCm} cm
            </span>
          </div>
          <div className="bg-surface-container-lowest p-3 rounded-lg">
            <span className="font-label-sm text-label-sm text-outline uppercase tracking-wider block">
              Grip Diameter
            </span>
            <span className="font-label-lg text-label-lg text-on-surface font-bold mt-0.5 block">
              Ø {variant.gripDiameterCm} cm Beech
            </span>
          </div>
          <div className="bg-surface-container-lowest p-3 rounded-lg">
            <span className="font-label-sm text-label-sm text-outline uppercase tracking-wider block">
              Base Wood
            </span>
            <span className="font-label-lg text-label-lg text-on-surface font-bold mt-0.5 block">
              {selected.woodBase}
            </span>
          </div>
          <div className="bg-surface-container-lowest p-3 rounded-lg">
            <span className="font-label-sm text-label-sm text-outline uppercase tracking-wider block">
              Safe Proof Load
            </span>
            <span className="font-label-lg text-label-lg text-tertiary font-bold mt-0.5 block">
              {selected.loadLimitKg} kg Tested
            </span>
          </div>
        </div>

        <div className="flex items-center justify-between flex-wrap gap-3 pt-1">
          <p className="font-body-sm text-body-sm text-on-surface-variant flex-1 min-w-[200px]">
            {selected.description}
          </p>
          <Link
            href={`/products/${selected.slug}`}
            className="px-4 py-2.5 rounded-lg bg-primary text-on-primary font-label-md text-label-md font-bold shrink-0"
          >
            Order {isSmall ? "Small" : "Medium"} →
          </Link>
        </div>
      </div>

      {/* Full Comparison Table */}
      <div className="flex flex-col gap-2 pt-2">
        <span className="font-label-md text-label-md text-on-surface font-semibold uppercase tracking-wider">
          Full Matrix Overview
        </span>
        <div className="overflow-x-auto rounded-lg border border-outline-variant/30">
          <table className="w-full text-left font-body-sm text-body-sm">
            <thead className="bg-surface-container font-label-sm text-label-sm uppercase tracking-wider text-on-surface-variant">
              <tr>
                <th className="p-3 font-bold">Metric</th>
                <th className="p-3 font-bold text-primary">Small (₹649)</th>
                <th className="p-3 font-bold text-on-surface">
                  Medium (₹1,299)
                </th>
              </tr>
            </thead>
            <tbody>
              <tr className="bg-surface-container-lowest">
                <td className="p-3 font-semibold text-outline">Dimensions</td>
                <td className="p-3 text-on-surface">14 × 12 × 10 cm</td>
                <td className="p-3 text-on-surface font-medium">
                  50 × 13.7 × 10.9 cm
                </td>
              </tr>
              <tr className="bg-surface-container-low">
                <td className="p-3 font-semibold text-outline">
                  Handle Diameter
                </td>
                <td className="p-3 text-on-surface">Ø 3.0 cm Beech</td>
                <td className="p-3 text-on-surface font-medium">
                  Ø 3.8 cm Beech
                </td>
              </tr>
              <tr className="bg-surface-container-lowest">
                <td className="p-3 font-semibold text-outline">Base Timber</td>
                <td className="p-3 text-on-surface">Solid Teak Wood</td>
                <td className="p-3 text-on-surface font-medium">
                  Solid Teak Wood
                </td>
              </tr>
              <tr className="bg-surface-container-low">
                <td className="p-3 font-semibold text-outline">Finish</td>
                <td className="p-3 text-on-surface">Natural Wood</td>
                <td className="p-3 text-on-surface font-medium">
                  Natural Wood
                </td>
              </tr>
              <tr className="bg-surface-container-lowest">
                <td className="p-3 font-semibold text-outline">Tested Load</td>
                <td className="p-3 text-tertiary font-bold">100 kg Tested</td>
                <td className="p-3 text-tertiary font-bold">100 kg Tested</td>
              </tr>
              <tr className="bg-surface-container-low">
                <td className="p-3 font-semibold text-outline">Dispatch</td>
                <td className="p-3 text-on-surface">15–18 Days</td>
                <td className="p-3 text-on-surface font-medium">15–18 Days</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
