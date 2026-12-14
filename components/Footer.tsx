import Link from "next/link";
import { BRAND, buildGmailUrl } from "@/lib/catalog";

export function Footer() {
  return (
    <footer className="print:hidden w-full bg-surface-container-lowest border-t border-outline-variant/30 px-4 py-10 pb-28 md:pb-12">
      <div className="max-w-[1200px] mx-auto flex flex-col items-center text-center gap-4">
        <span className="font-headline-sm text-headline-sm tracking-[0.2em] uppercase font-bold text-on-surface">
          {BRAND.name}
        </span>

        <p className="font-body-sm text-body-sm text-on-surface-variant max-w-md leading-relaxed">
          Handcrafted teak and beech wood parallettes built for natural grip,
          neutral wrist alignment, and 100 kg static load tested stability.
        </p>

        <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-outline font-label-sm text-label-sm pt-1">
          <Link href="/" className="hover:text-on-surface transition-colors">
            All Products
          </Link>
          <span aria-hidden="true">•</span>
          <Link href="/specs" className="hover:text-on-surface transition-colors">
            Specs Guide
          </Link>
          <span aria-hidden="true">•</span>
          <Link href="/track" className="hover:text-on-surface transition-colors">
            Track Order
          </Link>
          <span aria-hidden="true">•</span>
          <Link
            href="/policies/shipping"
            className="hover:text-on-surface transition-colors"
          >
            Shipping Policy
          </Link>
          <span aria-hidden="true">•</span>
          <Link
            href="/policies/refund-warranty"
            className="hover:text-on-surface transition-colors"
          >
            Refund &amp; Warranty
          </Link>
          <span aria-hidden="true">•</span>
          <Link
            href="/policies/privacy"
            className="hover:text-on-surface transition-colors"
          >
            Privacy
          </Link>
          <span aria-hidden="true">•</span>
          <Link
            href="/policies/terms"
            className="hover:text-on-surface transition-colors"
          >
            Terms
          </Link>
        </div>

        <p className="font-body-sm text-body-sm text-on-surface-variant max-w-xl">
          {BRAND.shippingPolicySummary} • {BRAND.codPolicySummary}
        </p>

        <div className="font-body-sm text-body-sm text-on-surface-variant max-w-xl flex flex-col gap-1">
          <span>
            Workshop: {BRAND.workshopAddress} (
            <a
              href={BRAND.workshopMapUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary underline hover:brightness-110"
            >
              View on Google Maps
            </a>
            )
          </span>
          <span>
            Grievance &amp; Support: {BRAND.phoneE164} •{" "}
            <a
              href={buildGmailUrl("YCSTORES Support Inquiry")}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-primary underline"
            >
              {BRAND.email}
            </a>
          </span>
        </div>

        <span className="font-label-sm text-label-sm text-outline pt-1">
          © {new Date().getFullYear()} {BRAND.displayName}. Country of Origin:
          India. All rights reserved.
        </span>
      </div>
    </footer>
  );
}
