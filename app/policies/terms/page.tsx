import type { Metadata } from "next";
import { PolicyShell } from "@/components/PolicyShell";
import { BRAND } from "@/lib/catalog";

export const metadata: Metadata = { title: "Terms & Conditions" };

export default function TermsPage() {
  return (
    <PolicyShell title="Terms & Conditions" eyebrow="Storefront Terms">
      <p>
        All wooden parallettes sold on {BRAND.name} are handcrafted in{" "}
        <strong>Bengaluru, Karnataka (Country of Origin: India)</strong> using
        solid teak bases and natural beech handles, and tested up to{" "}
        <strong>{BRAND.loadLimitKg} kg static load</strong>.
      </p>
      <p>
        Product prices are listed in Indian Rupees (Small Parallettes: ₹649;
        Medium Parallettes: ₹1,299). {BRAND.name} currently operates as an
        unregistered small supplier (no GST charged; a Bill of Supply is issued
        for every order).
      </p>
      <p>
        By placing an order, you confirm that your delivery PIN code and contact
        number are accurate and that you will inspect and use the apparatus on
        stable, level surfaces within the 100 kg load rating. Orders paid via
        manual UPI enter crafting/dispatch upon UTR verification; COD orders
        require doorstep cash confirmation.
      </p>
      <p>
        All disputes are subject to the jurisdiction of Bengaluru, Karnataka. For
        support or grievances, reach out within our 48-hour acknowledgment SLA
        at <strong>{BRAND.email}</strong> or <strong>{BRAND.phoneE164}</strong>.
      </p>
    </PolicyShell>
  );
}
