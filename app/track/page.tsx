"use client";

import { useState } from "react";
import { BRAND } from "@/lib/catalog";
import {
  formatCustomerPaymentMethod,
  formatCustomerPaymentStatus,
} from "@/lib/status-labels";

interface TrackedOrder {
  orderNumber: string;
  customerName: string;
  city: string;
  state: string;
  paymentMethod: "UPI" | "UPI_MANUAL" | "COD";
  paymentStatus: string;
  orderStatus: string;
  totalInr: number;
  courierName: string | null;
  awbCode: string | null;
  createdAt: string;
  items: Array<{
    productName: string;
    quantity: number;
    unitPriceInr: number;
  }>;
}

export default function TrackOrderPage() {
  const [orderNumber, setOrderNumber] = useState("");
  const [phone, setPhone] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [order, setOrder] = useState<TrackedOrder | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setOrder(null);
    setLoading(true);
    try {
      const res = await fetch("/api/track", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderNumber, phone }),
      });
      const data = (await res.json()) as TrackedOrder & { error?: string };
      if (!res.ok) {
        setError(data.error || "Order not found.");
      } else {
        setOrder(data);
      }
    } catch {
      setError("Network error while tracking order.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-xl mx-auto w-full px-4 py-10 pb-24 flex flex-col gap-6">
      <div className="flex flex-col gap-1.5">
        <span className="font-label-sm text-label-sm uppercase tracking-widest text-primary font-bold">
          Workshop &amp; Courier Status
        </span>
        <h1 className="font-display-lg-mobile md:font-display-lg text-display-lg-mobile md:text-display-lg text-on-surface">
          Track Your Order
        </h1>
        <p className="font-body-md text-body-md text-on-surface-variant">
          Enter your Order ID (e.g. <code>YC-261203-ABCD</code>) and the
          10-digit mobile number used at checkout.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="bg-surface-container-lowest rounded-xl p-5 shadow-sm border border-outline-variant/40 flex flex-col gap-4"
      >
        <div className="flex flex-col gap-1">
          <label
            htmlFor="track-order-id"
            className="font-label-md text-label-md text-on-surface-variant"
          >
            Order ID *
          </label>
          <input
            id="track-order-id"
            type="text"
            required
            value={orderNumber}
            onChange={(e) => setOrderNumber(e.target.value)}
            placeholder="YC-261203-XXXX"
            className="w-full px-3.5 py-2.5 bg-surface-container-low rounded-lg text-on-surface font-body-md text-body-md border border-outline-variant/30 focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </div>

        <div className="flex flex-col gap-1">
          <label
            htmlFor="track-phone"
            className="font-label-md text-label-md text-on-surface-variant"
          >
            Mobile / WhatsApp Number *
          </label>
          <input
            id="track-phone"
            type="tel"
            maxLength={10}
            required
            value={phone}
            onChange={(e) => setPhone(e.target.value.replace(/\D/g, ""))}
            placeholder="10-digit mobile number"
            className="w-full px-3.5 py-2.5 bg-surface-container-low rounded-lg text-on-surface font-body-md text-body-md border border-outline-variant/30 focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </div>

        {error && (
          <p className="p-3 rounded-lg bg-error-container text-on-error-container font-body-sm text-body-sm">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full py-3 px-5 rounded-xl bg-primary text-on-primary font-label-lg text-label-lg font-bold disabled:opacity-60"
        >
          {loading ? "Checking..." : "Check Status"}
        </button>
      </form>

      {order && (
        <div className="bg-surface-container-lowest rounded-xl p-5 shadow-sm border border-outline-variant/40 flex flex-col gap-3">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <span className="font-headline-sm text-headline-sm text-on-surface font-bold">
              {order.orderNumber}
            </span>
            <span className="px-3 py-1 rounded-full bg-tertiary-fixed text-on-tertiary-fixed font-label-sm text-label-sm font-bold uppercase">
              {order.orderStatus}
            </span>
          </div>

          <p className="font-body-sm text-body-sm text-on-surface-variant">
            {order.customerName} • {order.city}, {order.state} •{" "}
            {formatCustomerPaymentMethod(order.paymentMethod)} —{" "}
            <span className="font-semibold text-on-surface">
              {formatCustomerPaymentStatus(order.paymentStatus)}
            </span>
          </p>

          <div className="border-t border-outline-variant/30 pt-2.5 flex flex-col gap-1">
            {order.items.map((item, idx) => (
              <div
                key={`${item.productName}-${idx}`}
                className="flex justify-between font-body-sm text-body-sm"
              >
                <span>
                  {item.productName} × {item.quantity}
                </span>
                <span>
                  ₹{(item.unitPriceInr * item.quantity).toLocaleString("en-IN")}
                </span>
              </div>
            ))}
          </div>

          <div className="bg-surface-container-low rounded-lg p-3 font-body-sm text-body-sm flex flex-col gap-1">
            <span>
              <strong>Dispatch Window:</strong> {BRAND.dispatchLabel}
            </span>
            <span>
              <strong>Courier:</strong>{" "}
              {order.courierName || "Assigned upon dispatch"}
            </span>
            {order.awbCode && (
              <span>
                <strong>Tracking / AWB:</strong>{" "}
                <span className="font-mono font-bold">{order.awbCode}</span>
              </span>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
