import type { Metadata } from "next";
import { PolicyShell } from "@/components/PolicyShell";
import { BRAND } from "@/lib/catalog";

export const metadata: Metadata = { title: "Privacy Policy" };

export default function PrivacyPolicyPage() {
  return (
    <PolicyShell title="Privacy Policy" eyebrow="Customer Data">
      <p>
        {BRAND.displayName} collects only the contact and delivery information
        (recipient name, 10-digit WhatsApp/mobile number, optional email, and
        shipping address/PIN code) needed to confirm orders, verify manual UPI
        UTR references, dispatch shipments, and provide warranty support.
      </p>
      <p>
        Payments made via UPI QR / UPI ID (<code>8660849273@yapl</code>) occur
        directly inside your bank or UPI app; we never collect or store your UPI
        PIN, card numbers, or banking credentials on our servers.
      </p>
      <p>
        We do not sell or rent customer phone numbers or addresses to third-party
        marketers. For data access, correction, or deletion requests, contact our
        Grievance Officer at <strong>{BRAND.email}</strong> or{" "}
        <strong>{BRAND.phoneE164}</strong>.
      </p>
    </PolicyShell>
  );
}
