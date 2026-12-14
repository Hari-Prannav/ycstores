import type { Metadata } from "next";
import { PolicyShell } from "@/components/PolicyShell";
import { BRAND } from "@/lib/catalog";
import { LOCAL_DELIVERY_CONFIG } from "@/lib/config";

export const metadata: Metadata = { title: "Shipping Policy" };

export default function ShippingPolicyPage() {
  return (
    <PolicyShell title="Shipping Policy" eyebrow="Fulfillment & Delivery">
      <p>
        <strong>Dispatch Timelines:</strong> Ready-stock {BRAND.displayName}{" "}
        wooden parallettes are dispatched within{" "}
        <strong>2–4 business days</strong>. Made-to-order handcrafted pairs
        are dispatched within <strong>15–18 days</strong> from order
        confirmation.
      </p>
      <p>
        <strong>Direct Local Delivery (Bangalore &amp; Chennai):</strong> Direct
        delivery is available for Bangalore (<code>560xxx</code>) and Chennai (
        <code>600xxx</code>) PIN codes at a flat delivery fee of{" "}
        <strong>₹{LOCAL_DELIVERY_CONFIG.shippingFee}</strong>.
      </p>
      <p>
        <strong>Cash on Delivery (COD):</strong> COD is available across
        Bangalore (<code>560xxx</code>) and Chennai (<code>600xxx</code>) with
        a doorstep cash handling fee of{" "}
        <strong>₹{LOCAL_DELIVERY_CONFIG.codFee}</strong> (shown clearly before
        checkout confirmation).
      </p>
      <p>
        <strong>Other Cities in India:</strong> For PIN codes outside
        Bangalore and Chennai, message us on WhatsApp ({BRAND.phoneE164}) with
        your PIN code for a custom courier quote before placing your order.
      </p>
      <p>
        <strong>Tracking:</strong> Once dispatched, your order status and
        delivery details can be checked anytime on our Track Order page.
      </p>
    </PolicyShell>
  );
}
