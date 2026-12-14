import type { Metadata } from "next";
import { PolicyShell } from "@/components/PolicyShell";
import { BRAND } from "@/lib/catalog";

export const metadata: Metadata = { title: "Refund, Return & Warranty Policy" };

export default function RefundWarrantyPolicyPage() {
  return (
    <PolicyShell
      title="Refund, Return & Warranty Policy"
      eyebrow="Quality Assurance"
    >
      <p>
        <strong>24-Hour Order Cancellation:</strong> Because made-to-order teak
        &amp; beech pairs enter workshop shaping promptly after order
        confirmation, orders may be cancelled for a full refund within{" "}
        <strong>24 hours</strong> of placement by contacting{" "}
        <strong>{BRAND.phoneE164}</strong> or <strong>{BRAND.email}</strong>.
      </p>
      <p>
        <strong>7-Day Defect &amp; Transit Damage Replacement:</strong> If your
        parallettes arrive damaged in transit or with a manufacturing defect,
        report the issue with unboxing photos/video within{" "}
        <strong>7 days</strong> of delivery for a free replacement or full
        refund.
      </p>
      <p>
        <strong>6-Month Structural Warranty (100 kg Static Load):</strong>{" "}
        Every pair is tested up to <strong>{BRAND.loadLimitKg} kg</strong>{" "}
        static load and backed by a <strong>6-month structural warranty</strong>{" "}
        against mortise joint failure or structural wood cracking under normal
        training use. Natural variations in teak and beech grain are inherent to
        solid timber and are not defects.
      </p>
      <p>
        <strong>UPI Refund Timeline:</strong> Approved cancellations and refunds
        are credited back to the customer&apos;s original UPI ID / bank account
        within <strong>3–5 business days</strong>.
      </p>
    </PolicyShell>
  );
}
