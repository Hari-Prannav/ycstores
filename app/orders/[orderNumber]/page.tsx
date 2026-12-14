import Link from "next/link";
import { notFound } from "next/navigation";
import { PrintReceiptButton } from "@/components/PrintReceiptButton";
import { BRAND, buildWhatsAppUrl } from "@/lib/catalog";
import { STORE_CONFIG } from "@/lib/config";
import { getOrderByNumber } from "@/lib/orders-store";
import {
  formatCustomerPaymentMethod,
  formatCustomerPaymentStatus,
} from "@/lib/status-labels";

export const dynamic = "force-dynamic";

export default async function OrderConfirmationPage({
  params,
}: {
  params: Promise<{ orderNumber: string }>;
}) {
  const { orderNumber } = await params;
  const order = await getOrderByNumber(orderNumber);

  if (!order) {
    notFound();
  }

  const isPendingUpi = order.paymentStatus === "PENDING_UPI_VERIFICATION";

  const whatsappScreenshotUrl = buildWhatsAppUrl(
    [
      `Hi YCSTORES, here is my UPI payment confirmation:`,
      `Order ID: ${order.orderNumber}`,
      `Amount Paid: ₹${order.totalInr.toLocaleString("en-IN")}`,
      `UTR / Ref ID: ${order.upiTransactionRef || "Attaching screenshot"}`,
    ].join("\n")
  );

  const whatsappGeneralUrl = buildWhatsAppUrl(
    `Hi YCSTORES, I just placed order ${order.orderNumber} (${order.paymentMethod}, Total ₹${order.totalInr}).`
  );

  const statusBadgeLabel = formatCustomerPaymentStatus(order.paymentStatus);

  const paymentMethodDisplay =
    order.paymentMethod === "COD"
      ? "Cash on Delivery"
      : `UPI — ${STORE_CONFIG.UPI_ID}`;

  const paymentStatusDisplay = formatCustomerPaymentStatus(
    order.paymentStatus
  );

  const formattedDate = new Date(order.createdAt).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

  return (
    <div className="max-w-3xl mx-auto w-full px-4 py-8 pb-24 print:py-0 print:px-0 flex flex-col gap-5">
      {/* Screen-only Action & Status Header */}
      <div className="print:hidden flex flex-col gap-3">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div className="flex items-center gap-2.5">
            <span
              className={`px-3 py-1 rounded-full font-label-sm text-label-sm uppercase tracking-wider font-bold ${
                isPendingUpi
                  ? "bg-primary-fixed text-on-primary-fixed"
                  : "bg-tertiary-fixed text-on-tertiary-fixed"
              }`}
            >
              {statusBadgeLabel}
            </span>
          </div>
          <PrintReceiptButton />
        </div>

        {isPendingUpi && (
          <div className="p-4 rounded-xl bg-primary-fixed/40 border border-primary/25 flex flex-col gap-2">
            <p className="font-label-lg text-label-lg text-on-surface font-bold">
              Payment Verification Pending — We will confirm your UPI transfer
              shortly
            </p>
            <p className="font-body-sm text-body-sm text-on-surface-variant">
              Submitted UTR / Ref:{" "}
              <span className="font-mono font-bold text-on-surface">
                {order.upiTransactionRef || "Not entered"}
              </span>
            </p>
            <a
              href={whatsappScreenshotUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-1 inline-flex items-center justify-center py-2.5 px-4 rounded-lg bg-whatsapp text-white font-label-md text-label-md font-bold sm:self-start"
            >
              Send Payment Screenshot on WhatsApp →
            </a>
          </div>
        )}
      </div>

      {/* Print-Ready 1-Page Order Receipt / Bill of Supply */}
      <article className="bg-surface-container-lowest rounded-xl p-6 md:p-8 shadow-sm border border-outline-variant/40 print:bg-white print:shadow-none print:border print:border-black/25 print:rounded-none print:p-6 flex flex-col gap-6">
        {/* Seller Header */}
        <header className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 border-b border-outline-variant/40 print:border-black/20 pb-5">
          <div className="flex flex-col gap-1 max-w-md">
            <span className="font-label-sm text-label-sm uppercase tracking-widest text-primary print:text-black font-bold">
              Order Receipt / Bill of Supply
            </span>
            <h1 className="font-headline-md text-headline-md text-on-surface font-bold tracking-wide">
              {STORE_CONFIG.STORE_NAME}
            </h1>
            <p className="font-body-sm text-body-sm text-on-surface-variant print:text-black/80 leading-relaxed">
              {STORE_CONFIG.WORKSHOP_ADDRESS}
            </p>
            <p className="font-body-sm text-body-sm text-on-surface-variant print:text-black/80">
              Phone/WhatsApp: {STORE_CONFIG.SUPPORT_PHONE} • Email:{" "}
              {STORE_CONFIG.SUPPORT_EMAIL}
            </p>
          </div>

          <div className="sm:text-right flex flex-col gap-1 shrink-0">
            <span className="font-label-sm text-label-sm uppercase text-outline print:text-black/60">
              Order Number
            </span>
            <span className="font-mono font-bold text-lg text-on-surface">
              {order.orderNumber}
            </span>
            <span className="font-body-sm text-body-sm text-on-surface-variant print:text-black/80">
              Date: {formattedDate}
            </span>
            <span className="font-label-sm text-label-sm font-bold text-on-surface">
              Payment Status: {paymentStatusDisplay}
            </span>
          </div>
        </header>

        {/* Customer & Payment Details */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-surface-container-low print:bg-transparent print:border print:border-black/15 rounded-lg p-4 text-body-sm font-body-sm">
          <div className="flex flex-col gap-1">
            <span className="font-label-sm text-label-sm uppercase tracking-wider text-outline print:text-black/60 font-bold">
              Billed &amp; Delivered To
            </span>
            <strong className="text-on-surface">{order.customerName}</strong>
            <span className="text-on-surface-variant print:text-black/80">
              {order.addressLine}
            </span>
            <span className="text-on-surface-variant print:text-black/80">
              {order.city}, {order.state} – {order.pincode}
            </span>
            <span className="text-on-surface-variant print:text-black/80">
              Phone: +91 {order.phone}
            </span>
          </div>

          <div className="flex flex-col gap-1">
            <span className="font-label-sm text-label-sm uppercase tracking-wider text-outline print:text-black/60 font-bold">
              Payment &amp; Dispatch
            </span>
            <span className="text-on-surface">
              <strong>Method:</strong> {paymentMethodDisplay}
            </span>
            {order.upiTransactionRef && (
              <span className="text-on-surface font-mono">
                <strong>UTR / Ref:</strong> {order.upiTransactionRef}
              </span>
            )}
            <span className="text-on-surface">
              <strong>Payment Status:</strong> {paymentStatusDisplay}
            </span>
            <span className="text-on-surface-variant print:text-black/80">
              <strong>Dispatch:</strong> {BRAND.dispatchLabel}
            </span>
          </div>
        </div>

        {/* Itemized Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse font-body-sm text-body-sm">
            <thead>
              <tr className="border-b border-outline-variant/50 print:border-black/30 text-outline print:text-black uppercase font-label-sm text-label-sm">
                <th className="py-2.5 pr-3">Item Description</th>
                <th className="py-2.5 px-3 text-center">Qty</th>
                <th className="py-2.5 px-3 text-right">Rate</th>
                <th className="py-2.5 pl-3 text-right">Amount</th>
              </tr>
            </thead>
            <tbody>
              {order.items.map((item) => (
                <tr
                  key={`${item.sku}-${item.variantLabel}`}
                  className="border-b border-outline-variant/25 print:border-black/15"
                >
                  <td className="py-3 pr-3">
                    <span className="font-semibold text-on-surface block">
                      {item.productName}
                    </span>
                    <span className="text-on-surface-variant print:text-black/70 text-xs">
                      {item.variantLabel} • Teak &amp; Beech
                    </span>
                  </td>
                  <td className="py-3 px-3 text-center font-medium">
                    {item.quantity}
                  </td>
                  <td className="py-3 px-3 text-right">
                    ₹{item.unitPriceInr.toLocaleString("en-IN")}
                  </td>
                  <td className="py-3 pl-3 text-right font-semibold text-on-surface">
                    ₹{(item.unitPriceInr * item.quantity).toLocaleString("en-IN")}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Totals */}
        <div className="flex flex-col gap-1.5 sm:w-80 sm:ml-auto font-body-sm text-body-sm text-on-surface-variant print:text-black">
          <div className="flex justify-between">
            <span>Subtotal</span>
            <span>₹{order.subtotalInr.toLocaleString("en-IN")}</span>
          </div>
          {order.paymentMethod === "COD" ? (
            <div className="flex justify-between gap-3">
              <span>
                Doorstep Delivery &amp; Cash Handling Charge (₹
                {order.shippingInr} + ₹{order.codFeeInr})
              </span>
              <span className="shrink-0">
                ₹{(order.shippingInr + order.codFeeInr).toLocaleString("en-IN")}
              </span>
            </div>
          ) : (
            <div className="flex justify-between">
              <span>Direct Local Delivery</span>
              <span>₹{order.shippingInr.toLocaleString("en-IN")}</span>
            </div>
          )}
          <div className="flex justify-between font-headline-sm text-headline-sm text-on-surface font-bold pt-2 border-t border-outline-variant/40 print:border-black/30">
            <span>
              Grand Total ({formatCustomerPaymentMethod(order.paymentMethod)})
            </span>
            <span className="text-primary print:text-black">
              ₹{order.totalInr.toLocaleString("en-IN")}
            </span>
          </div>
        </div>

        {/* Legal Note */}
        <footer className="border-t border-outline-variant/30 print:border-black/20 pt-4 text-xs text-outline print:text-black/75 leading-relaxed">
          Bill of Supply — Unregistered Small Supplier (No GST Charged).
          Country of Origin: India. Tested up to 100 kg static load.
        </footer>
      </article>

      {/* Screen-only Bottom Actions */}
      <div className="print:hidden flex flex-col sm:flex-row gap-3">
        <a
          href={isPendingUpi ? whatsappScreenshotUrl : whatsappGeneralUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="flex-1 py-3 px-4 rounded-xl bg-whatsapp text-white font-label-lg text-label-lg font-bold text-center"
        >
          {isPendingUpi
            ? "Send Payment Screenshot"
            : "Share Order on WhatsApp"}
        </a>
        <Link
          href="/track"
          className="flex-1 py-3 px-4 rounded-xl bg-surface-container text-on-surface font-label-lg text-label-lg font-bold text-center"
        >
          Track Order Status
        </Link>
      </div>
    </div>
  );
}
