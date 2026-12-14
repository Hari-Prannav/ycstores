import Link from "next/link";
import { BRAND } from "@/lib/catalog";

export function PolicyShell({
  title,
  eyebrow,
  children,
}: {
  title: string;
  eyebrow: string;
  children: React.ReactNode;
}) {
  return (
    <div className="max-w-3xl mx-auto w-full px-4 py-10 pb-24 flex flex-col gap-6">
      <div className="flex flex-col gap-1.5">
        <span className="font-label-sm text-label-sm uppercase tracking-widest text-primary font-bold">
          {eyebrow}
        </span>
        <h1 className="font-display-lg-mobile md:font-display-lg text-display-lg-mobile md:text-display-lg text-on-surface">
          {title}
        </h1>
      </div>

      <article className="bg-surface-container-lowest rounded-xl p-6 shadow-sm border border-outline-variant/40 flex flex-col gap-4 font-body-md text-body-md text-on-surface-variant leading-relaxed">
        {children}

        <div className="border-t border-outline-variant/30 pt-4 mt-2 flex flex-col gap-1.5 text-body-sm font-body-sm">
          <strong className="text-on-surface">
            Seller Workshop &amp; Grievance Officer (Consumer Protection Rules,
            2020)
          </strong>
          <span>
            <strong>Brand:</strong> {BRAND.name} •{" "}
            <strong>Country of Origin:</strong> India (Manufactured at
            Bengaluru, Karnataka)
          </span>
          <span>
            <strong>Workshop Address:</strong> {BRAND.workshopAddress}{" "}
            <a
              href={BRAND.workshopMapUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary underline font-semibold"
            >
              (Google Maps)
            </a>
          </span>
          <span>
            <strong>Grievance Officer Contact:</strong> {BRAND.phoneE164} |{" "}
            {BRAND.email}
          </span>
          <span>
            <strong>Grievance SLA:</strong> Acknowledged within{" "}
            <strong>48 hours</strong> and resolved within{" "}
            <strong>30 days</strong> of complaint receipt.
          </span>
        </div>
      </article>

      <div className="text-body-sm font-body-sm text-outline flex flex-wrap items-center justify-between gap-2">
        <span>
          Support: {BRAND.email} | {BRAND.phoneE164}
        </span>
        <Link href="/" className="text-primary font-semibold hover:underline">
          ← Back to Storefront
        </Link>
      </div>
    </div>
  );
}
