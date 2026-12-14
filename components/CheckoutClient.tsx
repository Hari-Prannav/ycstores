"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { QRCodeSVG } from "qrcode.react";
import { useCart } from "@/components/CartProvider";
import {
  BRAND,
  buildWhatsAppUrl,
  type CatalogProduct,
} from "@/lib/catalog";
import { buildUpiPayUri, PAYMENT_MODE, UPI_CONFIG } from "@/lib/config";
import type { ShippingQuoteResult } from "@/lib/shipping";

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => {
      open: () => void;
    };
  }
}

export function CheckoutClient({ products }: { products: CatalogProduct[] }) {
  const router = useRouter();
  const { items, subtotalInr, addItem, updateQuantity, removeItem, clearCart } =
    useCart();

  const [customerName, setCustomerName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [pincode, setPincode] = useState("");
  const [city, setCity] = useState("");
  const [stateName, setStateName] = useState("");
  const [addressLine, setAddressLine] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<"UPI" | "COD">("UPI");
  const [upiTransactionRef, setUpiTransactionRef] = useState("");
  const [copiedUpi, setCopiedUpi] = useState(false);

  const [quote, setQuote] = useState<ShippingQuoteResult | null>(null);
  const [quoteLoading, setQuoteLoading] = useState(false);
  const [quoteError, setQuoteError] = useState<string | null>(null);
  const quoteCacheRef = useRef<Map<string, ShippingQuoteResult>>(new Map());

  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const itemsPayload = useMemo(
    () => items.map((i) => ({ sku: i.sku, quantity: i.quantity })),
    [items]
  );
  const itemsKey = useMemo(
    () => itemsPayload.map((i) => `${i.sku}:${i.quantity}`).join("|"),
    [itemsPayload]
  );

  // Auto-fetch delivery rate (300ms debounce + local cache for repeated PIN lookups)
  useEffect(() => {
    const cleanPin = pincode.trim();
    if (!/^[1-9][0-9]{5}$/.test(cleanPin) || itemsPayload.length === 0) {
      setQuote(null);
      setQuoteError(null);
      setQuoteLoading(false);
      return;
    }

    const cacheKey = `${cleanPin}:${itemsKey}`;
    const cached = quoteCacheRef.current.get(cacheKey);
    if (cached) {
      setQuote(cached);
      if (cached.city) setCity(cached.city);
      if (cached.state) setStateName(cached.state);
      setQuoteError(
        cached.serviceable
          ? null
          : cached.message ||
              "Delivery is currently unavailable for this PIN code."
      );
      setQuoteLoading(false);
      return;
    }

    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setQuoteLoading(true);
      setQuoteError(null);
      try {
        const res = await fetch("/api/shipping/quote", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            pincode: cleanPin,
            items: itemsPayload,
          }),
          signal: controller.signal,
        });
        const data = (await res.json()) as ShippingQuoteResult & {
          error?: string;
        };
        if (!res.ok) {
          setQuoteError(data.error || "Unable to fetch delivery rate.");
          setQuote(null);
        } else {
          quoteCacheRef.current.set(cacheKey, data);
          setQuote(data);
          if (data.city) setCity(data.city);
          if (data.state) setStateName(data.state);
          if (!data.serviceable) {
            setQuoteError(
              data.message ||
                "Delivery is currently unavailable for this PIN code."
            );
          }
        }
      } catch (err) {
        if ((err as { name?: string }).name !== "AbortError") {
          setQuoteError("Could not reach delivery estimator.");
        }
      } finally {
        setQuoteLoading(false);
      }
    }, 300);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [pincode, itemsKey, itemsPayload]);

  const shippingInr = quote?.serviceable ? quote.shippingFee : 0;
  const codFeeInr =
    quote?.serviceable && paymentMethod === "COD" ? quote.codFee : 0;
  const doorstepCodCombinedInr = shippingInr + codFeeInr;
  const grandTotalInr = subtotalInr + shippingInr + codFeeInr;
  const upiPayUri = buildUpiPayUri(grandTotalInr);
  const isManualUpi = PAYMENT_MODE === "MANUAL_UPI";
  const isOutstationBlocked = Boolean(quote && !quote.serviceable);

  const outstationWhatsAppUrl = buildWhatsAppUrl(
    [
      `Hi YCSTORES, I'd like a custom courier quote for my order:`,
      ...items.map(
        (i) =>
          `• ${i.name} × ${i.quantity} (₹${(i.priceInr * i.quantity).toLocaleString("en-IN")})`
      ),
      `Subtotal: ₹${subtotalInr.toLocaleString("en-IN")}`,
      `PIN Code: ${pincode || "Not entered"}`,
      city || stateName ? `Location: ${city}${stateName ? `, ${stateName}` : ""}` : null,
      addressLine ? `Address: ${addressLine}` : null,
    ]
      .filter(Boolean)
      .join("\n")
  );

  const handleCopyUpi = async () => {
    try {
      await navigator.clipboard.writeText(UPI_CONFIG.id);
      setCopiedUpi(true);
      setTimeout(() => setCopiedUpi(false), 2000);
    } catch {
      // Fallback ignored if clipboard blocked
    }
  };

  const loadRazorpayScript = (): Promise<boolean> => {
    if (window.Razorpay) return Promise.resolve(true);
    return new Promise((resolve) => {
      const script = document.createElement("script");
      script.src = "https://checkout.razorpay.com/v1/checkout.js";
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });
  };

  const handlePlaceOrder = async () => {
    setSubmitError(null);

    if (items.length === 0) {
      setSubmitError("Add at least one parallette pair to proceed.");
      return;
    }
    if (!customerName.trim() || !/^[6-9][0-9]{9}$/.test(phone.trim())) {
      setSubmitError(
        "Enter recipient name and a valid 10-digit WhatsApp/mobile number."
      );
      return;
    }
    if (
      !/^[1-9][0-9]{5}$/.test(pincode.trim()) ||
      !city.trim() ||
      !stateName.trim() ||
      !addressLine.trim()
    ) {
      setSubmitError("Complete your PIN code, city, state, and street address.");
      return;
    }
    if (!quote || !quote.serviceable) {
      setSubmitError(
        quote?.message ||
          "Direct checkout is currently available for Bangalore (560xxx) and Chennai (600xxx). Use WhatsApp below for other cities."
      );
      return;
    }
    if (
      paymentMethod === "UPI" &&
      isManualUpi &&
      upiTransactionRef.trim() &&
      !/^[A-Za-z0-9]{8,24}$/.test(upiTransactionRef.trim())
    ) {
      setSubmitError(
        "UPI Reference / UTR should be 8–24 letters or digits (typically 12 digits), or leave blank and share on WhatsApp."
      );
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName: customerName.trim(),
          phone: phone.trim(),
          email: email.trim() || undefined,
          pincode: pincode.trim(),
          city: city.trim(),
          state: stateName.trim(),
          addressLine: addressLine.trim(),
          paymentMethod:
            paymentMethod === "COD"
              ? "COD"
              : isManualUpi
                ? "UPI_MANUAL"
                : "UPI",
          upiTransactionRef:
            paymentMethod === "UPI" && isManualUpi
              ? upiTransactionRef.trim() || undefined
              : undefined,
          items: items.map((i) => ({ sku: i.sku, quantity: i.quantity })),
        }),
      });

      const data = (await res.json()) as {
        error?: string;
        orderNumber: string;
        totalInr: number;
        paymentMode: "cod" | "razorpay" | "manual_upi";
        razorpay?: {
          keyId: string;
          orderId: string;
          amountPaise: number;
        };
      };

      if (!res.ok) {
        setSubmitError(data.error || "Order creation failed.");
        return;
      }

      if (data.paymentMode === "razorpay" && data.razorpay) {
        const loaded = await loadRazorpayScript();
        if (!loaded || !window.Razorpay) {
          setSubmitError(
            "Unable to load Razorpay Checkout. Please check your connection or choose COD."
          );
          return;
        }

        const rzp = new window.Razorpay({
          key: data.razorpay.keyId,
          amount: data.razorpay.amountPaise,
          currency: "INR",
          name: BRAND.name,
          description: `Order ${data.orderNumber}`,
          order_id: data.razorpay.orderId,
          prefill: {
            name: customerName.trim(),
            contact: `+91${phone.trim()}`,
            email: email.trim() || undefined,
          },
          theme: { color: "#94451f" },
          handler: async (response: {
            razorpay_order_id: string;
            razorpay_payment_id: string;
            razorpay_signature: string;
          }) => {
            await fetch("/api/orders/verify-payment", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                orderNumber: data.orderNumber,
                ...response,
              }),
            });
            clearCart();
            router.push(`/orders/${data.orderNumber}`);
          },
        });
        rzp.open();
        return;
      }

      clearCart();
      router.push(`/orders/${data.orderNumber}`);
    } catch {
      setSubmitError("Network error while placing order. Please retry.");
    } finally {
      setSubmitting(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-12 flex flex-col gap-6 text-center items-center">
        <h1 className="font-headline-lg-mobile md:font-headline-lg text-headline-lg-mobile md:text-headline-lg text-on-surface">
          Your Workshop Bag is Empty
        </h1>
        <p className="font-body-md text-body-md text-on-surface-variant max-w-md">
          Pick one of our handcrafted teak &amp; beech parallettes below to
          calculate delivery charges for Bangalore (560xxx) or Chennai (600xxx).
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 w-full text-left">
          {products.map((p) => {
            const v = p.variants[0];
            const dimLabel = `${v.lengthCm} × ${v.widthCm} × ${v.heightCm} cm`;
            return (
              <div
                key={p.id}
                className="bg-surface-container-lowest rounded-xl p-4 border border-outline-variant/40 flex flex-col justify-between gap-3"
              >
                <div>
                  <h2 className="font-headline-sm text-headline-sm text-on-surface font-bold">
                    {p.name}
                  </h2>
                  <p className="font-body-sm text-body-sm text-on-surface-variant">
                    {dimLabel} • Ø {v.gripDiameterCm} cm
                  </p>
                  <p className="font-headline-sm text-headline-sm text-primary font-bold mt-1">
                    ₹{v.priceInr.toLocaleString("en-IN")}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    addItem({
                      variantId: v.id,
                      slug: p.slug,
                      sku: v.sku,
                      name: p.name,
                      variantLabel: v.label,
                      priceInr: v.priceInr,
                      image: p.images[0] || "/images/medium-pair-sand.jpeg",
                      dimensionsLabel: dimLabel,
                      gripDiameterCm: v.gripDiameterCm,
                    })
                  }
                  className="w-full py-2.5 px-4 rounded-lg bg-primary text-on-primary font-label-md text-label-md font-bold"
                >
                  + Add to Bag
                </button>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  const desktopSubmitLabel = submitting
    ? "Processing Order..."
    : paymentMethod === "COD"
      ? `Confirm COD Order (₹${grandTotalInr.toLocaleString("en-IN")})`
      : isManualUpi
        ? "I Have Paid — Place Order"
        : `Pay ₹${grandTotalInr.toLocaleString("en-IN")} Online`;

  const mobileSubmitLabel = submitting
    ? "Processing..."
    : paymentMethod === "COD"
      ? "Confirm COD"
      : isManualUpi
        ? "I Have Paid"
        : `Pay ₹${grandTotalInr.toLocaleString("en-IN")}`;

  return (
    <div className="max-w-[1100px] mx-auto w-full px-4 md:px-10 py-6 pb-36 md:pb-16">
      {/* Header Row */}
      <div className="flex items-center justify-between mb-4">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-on-surface-variant hover:text-primary font-label-md text-label-md"
        >
          <span aria-hidden="true">←</span>
          <span>Continue Shopping</span>
        </Link>
        <span className="bg-surface-container-high px-3 py-1 rounded-full text-on-surface-variant font-label-sm text-label-sm font-semibold">
          Express Checkout
        </span>
      </div>

      <header className="pb-5">
        <h1 className="font-headline-lg-mobile md:font-headline-lg text-headline-lg-mobile md:text-headline-lg text-on-surface font-medium">
          Your Workshop Bag
        </h1>
        <p className="font-body-sm text-body-sm text-on-surface-variant mt-0.5">
          Direct delivery &amp; COD in Bangalore (560xxx) and Chennai (600xxx) •{" "}
          {BRAND.dispatchLabel} for made-to-order pairs.
        </p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Cart Items + Address + Payment */}
        <div className="lg:col-span-7 flex flex-col gap-5">
          {/* Cart Items */}
          <div className="flex flex-col gap-3">
            {items.map((item) => (
              <article
                key={item.variantId}
                className="bg-surface-container-lowest rounded-xl p-4 shadow-sm border border-outline-variant/40 flex gap-3.5 items-start"
              >
                <div className="relative w-20 h-20 md:w-24 md:h-24 rounded-lg overflow-hidden bg-surface-container shrink-0">
                  <Image
                    src={item.image}
                    alt={item.name}
                    fill
                    sizes="96px"
                    className="object-cover"
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="font-label-sm text-label-sm uppercase tracking-wider text-tertiary font-bold block">
                        Natural Teak &amp; Beech
                      </span>
                      <h2 className="font-headline-sm text-headline-sm text-on-surface font-semibold">
                        {item.name}
                      </h2>
                      <p className="font-body-sm text-body-sm text-on-surface-variant">
                        {item.dimensionsLabel} • Ø {item.gripDiameterCm} cm
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeItem(item.variantId)}
                      aria-label={`Remove ${item.name}`}
                      className="text-outline hover:text-error p-1 text-sm"
                    >
                      Remove
                    </button>
                  </div>

                  <div className="flex items-center justify-between mt-3">
                    <span className="font-headline-sm text-headline-sm text-primary font-bold">
                      ₹{(item.priceInr * item.quantity).toLocaleString("en-IN")}
                    </span>
                    <div className="flex items-center bg-surface-container rounded-lg p-0.5">
                      <button
                        type="button"
                        aria-label="Decrease quantity"
                        onClick={() => updateQuantity(item.variantId, -1)}
                        className="w-7 h-7 flex items-center justify-center rounded-md bg-surface-container-lowest text-on-surface font-bold"
                      >
                        −
                      </button>
                      <span className="w-8 text-center font-label-lg text-label-lg text-on-surface font-semibold">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        aria-label="Increase quantity"
                        onClick={() => updateQuantity(item.variantId, 1)}
                        className="w-7 h-7 flex items-center justify-center rounded-md bg-surface-container-lowest text-on-surface font-bold"
                      >
                        +
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>

          {/* Shipping Form */}
          <section className="bg-surface-container-lowest rounded-xl p-5 shadow-sm border border-outline-variant/40 flex flex-col gap-4">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div className="flex items-center gap-2">
                <span className="w-7 h-7 rounded-full bg-primary-fixed text-on-primary-fixed font-label-md text-label-md flex items-center justify-center font-bold">
                  1
                </span>
                <h2 className="font-headline-sm text-headline-sm text-on-surface">
                  Shipping Address
                </h2>
              </div>
              <span className="font-label-sm text-label-sm text-on-surface-variant font-semibold">
                Bangalore (560xxx) &amp; Chennai (600xxx)
              </span>
            </div>

            <div className="flex flex-col gap-3">
              <div className="flex flex-col gap-1">
                <label
                  htmlFor="full-name"
                  className="font-label-md text-label-md text-on-surface-variant"
                >
                  Recipient Full Name *
                </label>
                <input
                  id="full-name"
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="e.g. Vikramaditya Rao"
                  className="w-full px-3.5 py-2.5 bg-surface-container-low rounded-lg text-on-surface font-body-md text-body-md focus:bg-surface-container-lowest focus:ring-2 focus:ring-primary focus:outline-none border border-outline-variant/30"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="flex flex-col gap-1">
                  <label
                    htmlFor="whatsapp-phone"
                    className="font-label-md text-label-md text-on-surface-variant"
                  >
                    WhatsApp / Mobile (+91) *
                  </label>
                  <input
                    id="whatsapp-phone"
                    type="tel"
                    inputMode="numeric"
                    maxLength={10}
                    required
                    value={phone}
                    onChange={(e) =>
                      setPhone(e.target.value.replace(/\D/g, ""))
                    }
                    placeholder="10-digit number"
                    className="w-full px-3.5 py-2.5 bg-surface-container-low rounded-lg text-on-surface font-body-md text-body-md focus:bg-surface-container-lowest focus:ring-2 focus:ring-primary focus:outline-none border border-outline-variant/30"
                  />
                </div>

                <div className="flex flex-col gap-1">
                  <label
                    htmlFor="customer-email"
                    className="font-label-md text-label-md text-on-surface-variant"
                  >
                    Email (optional receipt)
                  </label>
                  <input
                    id="customer-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full px-3.5 py-2.5 bg-surface-container-low rounded-lg text-on-surface font-body-md text-body-md focus:bg-surface-container-lowest focus:ring-2 focus:ring-primary focus:outline-none border border-outline-variant/30"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="flex flex-col gap-1">
                  <label
                    htmlFor="pin-code"
                    className="font-label-md text-label-md text-on-surface-variant"
                  >
                    PIN Code *
                  </label>
                  <input
                    id="pin-code"
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    required
                    value={pincode}
                    onChange={(e) =>
                      setPincode(e.target.value.replace(/\D/g, ""))
                    }
                    placeholder="560001 or 600001"
                    className="w-full px-3.5 py-2.5 bg-surface-container-low rounded-lg text-on-surface font-body-md text-body-md focus:bg-surface-container-lowest focus:ring-2 focus:ring-primary focus:outline-none border border-outline-variant/30"
                  />
                </div>

                <div className="flex flex-col gap-1">
                  <label
                    htmlFor="city-input"
                    className="font-label-md text-label-md text-on-surface-variant"
                  >
                    City *
                  </label>
                  <input
                    id="city-input"
                    type="text"
                    required
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="Bangalore / Chennai"
                    className="w-full px-3.5 py-2.5 bg-surface-container-low rounded-lg text-on-surface font-body-md text-body-md focus:bg-surface-container-lowest focus:ring-2 focus:ring-primary focus:outline-none border border-outline-variant/30"
                  />
                </div>

                <div className="flex flex-col gap-1">
                  <label
                    htmlFor="state-input"
                    className="font-label-md text-label-md text-on-surface-variant"
                  >
                    State *
                  </label>
                  <input
                    id="state-input"
                    type="text"
                    required
                    value={stateName}
                    onChange={(e) => setStateName(e.target.value)}
                    placeholder="Karnataka / Tamil Nadu"
                    className="w-full px-3.5 py-2.5 bg-surface-container-low rounded-lg text-on-surface font-body-md text-body-md focus:bg-surface-container-lowest focus:ring-2 focus:ring-primary focus:outline-none border border-outline-variant/30"
                  />
                </div>
              </div>

              {quoteLoading && (
                <p className="font-body-sm text-body-sm text-primary">
                  Checking serviceability for PIN {pincode}...
                </p>
              )}

              {quoteError && (
                <div className="p-3.5 rounded-xl bg-error-container/60 border border-error/25 flex flex-col gap-2.5">
                  <p className="font-body-sm text-body-sm text-on-error-container font-medium">
                    {quoteError}
                  </p>
                  {isOutstationBlocked && (
                    <a
                      href={outstationWhatsAppUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg bg-whatsapp text-white font-label-md text-label-md font-bold"
                    >
                      <span>Order via WhatsApp (Custom Courier Quote) →</span>
                    </a>
                  )}
                </div>
              )}

              {quote?.serviceable && (
                <div className="p-3 rounded-lg bg-tertiary-fixed/40 border border-tertiary/25 flex items-center justify-between flex-wrap gap-2">
                  <span className="font-body-sm text-body-sm text-on-tertiary-fixed font-medium">
                    {quote.courierName} • {quote.estimatedDays}
                  </span>
                  <span className="font-label-sm text-label-sm text-tertiary font-bold uppercase">
                    {quote.totalWeightKg} kg parcel
                  </span>
                </div>
              )}

              <div className="flex flex-col gap-1">
                <label
                  htmlFor="street-address"
                  className="font-label-md text-label-md text-on-surface-variant"
                >
                  Flat / House No., Street &amp; Landmark *
                </label>
                <textarea
                  id="street-address"
                  rows={2}
                  required
                  value={addressLine}
                  onChange={(e) => setAddressLine(e.target.value)}
                  placeholder="House/Flat No., Building, Street, Landmark..."
                  className="w-full px-3.5 py-2.5 bg-surface-container-low rounded-lg text-on-surface font-body-md text-body-md focus:bg-surface-container-lowest focus:ring-2 focus:ring-primary focus:outline-none border border-outline-variant/30 resize-none"
                />
              </div>
            </div>
          </section>

          {/* Payment Method */}
          <section className="bg-surface-container-lowest rounded-xl p-5 shadow-sm border border-outline-variant/40 flex flex-col gap-3.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="w-7 h-7 rounded-full bg-primary-fixed text-on-primary-fixed font-label-md text-label-md flex items-center justify-center font-bold">
                  2
                </span>
                <h2 className="font-headline-sm text-headline-sm text-on-surface">
                  Payment Method
                </h2>
              </div>
              <span className="font-label-sm text-label-sm bg-tertiary-fixed text-on-tertiary-fixed font-semibold px-2.5 py-0.5 rounded-full">
                UPI &amp; COD
              </span>
            </div>

            <div className="flex flex-col gap-2.5">
              <label
                className={`p-3.5 rounded-xl cursor-pointer border transition-all flex flex-col gap-3 ${
                  paymentMethod === "UPI"
                    ? "bg-surface-container-low border-primary shadow-sm"
                    : "bg-surface-container-lowest border-outline-variant/40"
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-start gap-3">
                    <input
                      type="radio"
                      name="payment-method"
                      checked={paymentMethod === "UPI"}
                      onChange={() => setPaymentMethod("UPI")}
                      className="mt-1 accent-primary"
                    />
                    <div>
                      <span className="font-label-lg text-label-lg text-on-surface font-bold block">
                        {isManualUpi
                          ? "Direct UPI QR / UPI ID"
                          : "Online Payment (UPI / Cards)"}
                      </span>
                      <span className="font-body-sm text-body-sm text-tertiary font-semibold">
                        Zero cash handling fee • GPay, PhonePe, Paytm, BHIM
                      </span>
                    </div>
                  </div>
                  <span className="font-label-sm text-label-sm bg-primary-fixed text-on-primary-fixed px-2 py-0.5 rounded font-bold uppercase shrink-0">
                    Recommended
                  </span>
                </div>

                {/* Dynamic Amount-Locked Manual UPI QR Box */}
                {paymentMethod === "UPI" && isManualUpi && (
                  <div
                    onClick={(e) => e.stopPropagation()}
                    className="bg-surface-container-lowest rounded-xl p-4 border border-outline-variant/50 flex flex-col gap-4 cursor-default"
                  >
                    <div className="flex flex-col sm:flex-row gap-4 items-center">
                      <div className="p-2.5 rounded-lg border border-outline-variant/40 bg-white flex flex-col items-center justify-center shrink-0 shadow-sm">
                        <QRCodeSVG
                          value={upiPayUri}
                          size={144}
                          level="M"
                          includeMargin={false}
                        />
                        <span className="font-label-sm text-label-sm text-outline mt-1.5">
                          Scan &amp; Pay ₹{grandTotalInr.toLocaleString("en-IN")}
                        </span>
                      </div>

                      <div className="flex-1 w-full flex flex-col gap-2.5">
                        <div className="flex items-center justify-between gap-2 bg-surface-container-low p-2.5 rounded-lg border border-outline-variant/30">
                          <div className="min-w-0">
                            <span className="font-label-sm text-label-sm text-outline uppercase block">
                              UPI ID ({UPI_CONFIG.payeeName})
                            </span>
                            <span className="font-mono font-bold text-on-surface text-sm break-all">
                              {UPI_CONFIG.id}
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={handleCopyUpi}
                            className="px-3 py-1.5 rounded-md bg-primary text-on-primary font-label-sm text-label-sm font-bold shrink-0"
                          >
                            {copiedUpi ? "Copied!" : "Copy"}
                          </button>
                        </div>

                        <div className="flex items-center justify-between bg-primary-fixed/30 px-3 py-2 rounded-lg">
                          <span className="font-body-sm text-body-sm text-on-surface-variant">
                            Locked Amount
                          </span>
                          <span className="font-headline-sm text-headline-sm text-primary font-bold">
                            ₹{grandTotalInr.toLocaleString("en-IN")}
                          </span>
                        </div>

                        <a
                          href={upiPayUri}
                          className="w-full py-2.5 px-3 rounded-lg bg-surface-container hover:bg-surface-container-high text-on-surface font-label-md text-label-md font-bold text-center transition-colors border border-outline-variant/30"
                        >
                          Open UPI App &amp; Pay ₹
                          {grandTotalInr.toLocaleString("en-IN")}
                        </a>
                      </div>
                    </div>

                    <div className="flex flex-col gap-1">
                      <label
                        htmlFor="upi-utr-input"
                        className="font-label-md text-label-md text-on-surface-variant"
                      >
                        12-Digit UPI UTR / Transaction Reference ID
                      </label>
                      <input
                        id="upi-utr-input"
                        type="text"
                        maxLength={24}
                        value={upiTransactionRef}
                        onChange={(e) => setUpiTransactionRef(e.target.value)}
                        placeholder="e.g. 412345678901"
                        className="w-full px-3.5 py-2.5 bg-surface-container-low rounded-lg text-on-surface font-mono text-body-md focus:bg-surface-container-lowest focus:ring-2 focus:ring-primary focus:outline-none border border-outline-variant/30"
                      />
                      <span className="font-body-sm text-body-sm text-outline">
                        Find the 12-digit UTR/UPI Ref in your GPay / PhonePe /
                        Paytm receipt before placing your order.
                      </span>
                    </div>
                  </div>
                )}
              </label>

              <label
                className={`p-3.5 rounded-xl cursor-pointer border transition-all flex items-start justify-between ${
                  paymentMethod === "COD"
                    ? "bg-surface-container-low border-primary shadow-sm"
                    : "bg-surface-container-lowest border-outline-variant/40"
                }`}
              >
                <div className="flex items-start gap-3">
                  <input
                    type="radio"
                    name="payment-method"
                    checked={paymentMethod === "COD"}
                    onChange={() => setPaymentMethod("COD")}
                    className="mt-1 accent-primary"
                  />
                  <div>
                    <span className="font-label-lg text-label-lg text-on-surface font-bold block">
                      Cash on Delivery (COD)
                    </span>
                    <span className="font-body-sm text-body-sm text-on-surface-variant">
                      Pay on doorstep delivery • Available in Bangalore &amp;
                      Chennai
                    </span>
                  </div>
                </div>
                <span className="font-label-sm text-label-sm text-secondary bg-surface-container px-2 py-0.5 rounded font-semibold shrink-0">
                  {quote?.serviceable
                    ? `+₹${quote.codFee}`
                    : "Enter PIN"}
                </span>
              </label>
            </div>
          </section>
        </div>

        {/* Right Column: Summary & Promise */}
        <div className="lg:col-span-5 flex flex-col gap-4 lg:sticky lg:top-24">
          <section className="bg-surface-container-lowest rounded-xl p-5 shadow-sm border border-outline-variant/40 flex flex-col gap-3">
            <h2 className="font-label-sm text-label-sm uppercase tracking-wider text-outline font-bold">
              Order Summary
            </h2>

            <div className="flex justify-between items-center text-on-surface-variant font-body-md text-body-md">
              <span>Items Subtotal</span>
              <span className="text-on-surface font-medium">
                ₹{subtotalInr.toLocaleString("en-IN")}
              </span>
            </div>

            {paymentMethod === "COD" ? (
              <div className="flex justify-between items-start gap-2 text-on-surface-variant font-body-md text-body-md">
                <div>
                  <span>Doorstep Delivery &amp; Cash Handling Charge</span>
                  {quote?.serviceable && (
                    <span className="block font-body-sm text-body-sm text-outline">
                      ₹{shippingInr} delivery + ₹{codFeeInr} COD fee
                    </span>
                  )}
                </div>
                <span className="text-on-surface font-medium shrink-0">
                  {quote?.serviceable
                    ? `₹${doorstepCodCombinedInr.toLocaleString("en-IN")}`
                    : "Enter PIN"}
                </span>
              </div>
            ) : (
              <div className="flex justify-between items-center text-on-surface-variant font-body-md text-body-md">
                <span>Direct Local Delivery Fee</span>
                <span className="text-on-surface font-medium">
                  {quote?.serviceable
                    ? `₹${shippingInr.toLocaleString("en-IN")}`
                    : "Enter PIN"}
                </span>
              </div>
            )}

            <div className="h-px bg-surface-container my-1" />

            <div className="flex justify-between items-baseline">
              <div>
                <span className="font-headline-sm text-headline-sm text-on-surface font-bold">
                  Total Payable
                </span>
                <span className="block font-body-sm text-body-sm text-outline">
                  {quote?.serviceable
                    ? quote.estimatedDays
                    : "Bangalore (560xxx) & Chennai (600xxx)"}
                </span>
              </div>
              <span className="font-headline-md text-headline-md text-primary font-bold">
                ₹{grandTotalInr.toLocaleString("en-IN")}
              </span>
            </div>

            {submitError && (
              <p className="p-3 rounded-lg bg-error-container text-on-error-container font-body-sm text-body-sm">
                {submitError}
              </p>
            )}

            <button
              type="button"
              disabled={submitting || isOutstationBlocked}
              onClick={handlePlaceOrder}
              className="hidden lg:flex w-full h-12 bg-on-surface hover:bg-primary disabled:opacity-50 text-surface font-label-lg text-label-lg rounded-xl items-center justify-center gap-2 transition-colors shadow-md mt-2"
            >
              {desktopSubmitLabel}
            </button>
          </section>

          <section className="bg-surface-container-high rounded-xl p-4 flex items-start gap-3.5">
            <div className="w-10 h-10 rounded-full bg-surface-container-lowest text-primary flex items-center justify-center shrink-0 font-bold">
              ✓
            </div>
            <div>
              <h3 className="font-label-lg text-label-lg text-on-surface font-bold">
                The YCSTORES Promise
              </h3>
              <p className="font-body-sm text-body-sm text-on-surface-variant leading-relaxed">
                Crafted with solid teak bases &amp; natural beech handles,
                built against joint wobble, and weight-tested to{" "}
                {BRAND.loadLimitKg} kg.
              </p>
            </div>
          </section>

          <div className="text-center">
            <a
              href={buildWhatsAppUrl(
                "Hi YCSTORES, I am at checkout and have a question about delivery charges or sizing."
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="font-label-md text-label-md text-tertiary hover:text-primary font-semibold"
            >
              Need help? Chat on WhatsApp ({BRAND.phoneE164})
            </a>
          </div>
        </div>
      </div>

      {/* Mobile Sticky Bottom Checkout Bar */}
      <div className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-surface/98 shadow-[0_-8px_24px_rgba(45,41,36,0.08)] border-t border-outline-variant/30 pb-safe">
        <div className="max-w-lg mx-auto px-4 py-3 flex items-center justify-between gap-3">
          <div className="flex flex-col">
            <span className="font-label-sm text-label-sm uppercase tracking-wider text-outline font-semibold">
              Total Payable
            </span>
            <span className="font-headline-md text-headline-md text-on-surface font-bold">
              ₹{grandTotalInr.toLocaleString("en-IN")}
            </span>
          </div>
          <button
            type="button"
            disabled={submitting || isOutstationBlocked}
            onClick={handlePlaceOrder}
            className="flex-1 max-w-[230px] h-12 bg-on-surface hover:bg-primary disabled:opacity-50 text-surface font-label-lg text-label-lg rounded-xl flex items-center justify-center transition-colors shadow-md"
          >
            {mobileSubmitLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
