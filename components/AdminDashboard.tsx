"use client";

import { useState } from "react";
import type { OrderRecord, OrderStatusType } from "@/lib/orders-store";

const STATUS_OPTIONS: OrderStatusType[] = [
  "PENDING",
  "CONFIRMED",
  "CRAFTING",
  "SHIPPED",
  "DELIVERED",
  "CANCELLED",
];

function csvCell(value: string | number | null | undefined): string {
  const str = value === null || value === undefined ? "" : String(value);
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

function buildOrdersCsv(orders: OrderRecord[]): string {
  const headers = [
    "OrderNumber",
    "Date",
    "CustomerName",
    "Phone",
    "City",
    "PinCode",
    "Items",
    "Subtotal",
    "DeliveryFee",
    "CodFee",
    "Total",
    "PaymentMethod",
    "PaymentStatus",
    "UpiUTR",
    "OrderStatus",
  ];

  const rows = orders.map((o) => [
    o.orderNumber,
    new Date(o.createdAt).toISOString().slice(0, 10),
    o.customerName,
    o.phone,
    o.city,
    o.pincode,
    o.items.map((i) => `${i.productName} x ${i.quantity}`).join("; "),
    o.subtotalInr,
    o.shippingInr,
    o.codFeeInr,
    o.totalInr,
    o.paymentMethod,
    o.paymentStatus,
    o.upiTransactionRef ?? "",
    o.orderStatus,
  ]);

  return [headers, ...rows]
    .map((row) => row.map(csvCell).join(","))
    .join("\r\n");
}

export function AdminDashboard({
  initialAuthenticated,
  initialOrders,
}: {
  initialAuthenticated: boolean;
  initialOrders: OrderRecord[];
}) {
  const [authenticated, setAuthenticated] = useState(initialAuthenticated);
  const [username, setUsername] = useState("yogcali");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [orders, setOrders] = useState<OrderRecord[]>(initialOrders);
  const [filterStatus, setFilterStatus] = useState<string>("ALL");
  const [savingId, setSavingId] = useState<string | null>(null);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    const res = await fetch("/api/admin/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password }),
    });
    if (!res.ok) {
      const data = (await res.json()) as { error?: string };
      setAuthError(data.error || "Invalid username or password.");
      return;
    }
    const listRes = await fetch("/api/admin/orders", { cache: "no-store" });
    const listData = (await listRes.json()) as { orders: OrderRecord[] };
    setOrders(listData.orders ?? []);
    setAuthenticated(true);
  };

  const handleRefreshOrders = async () => {
    const listRes = await fetch("/api/admin/orders", { cache: "no-store" });
    if (listRes.ok) {
      const listData = (await listRes.json()) as { orders: OrderRecord[] };
      setOrders(listData.orders ?? []);
    }
  };

  const handleLogout = async () => {
    await fetch("/api/admin/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "logout" }),
    });
    setAuthenticated(false);
    setOrders([]);
  };

  const handleExportCsv = () => {
    const csv = buildOrdersCsv(orders);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `ycstores-orders-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleUpdateOrder = async (
    orderNumber: string,
    orderStatus: OrderStatusType,
    awbCode: string,
    courierName: string
  ) => {
    setSavingId(orderNumber);
    try {
      const res = await fetch("/api/admin/orders", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "UPDATE_STATUS",
          orderNumber,
          orderStatus,
          awbCode,
          courierName,
        }),
      });
      if (res.ok) {
        const data = (await res.json()) as { order: OrderRecord };
        setOrders((prev) =>
          prev.map((o) => (o.orderNumber === orderNumber ? data.order : o))
        );
      }
    } finally {
      setSavingId(null);
    }
  };

  const handleVerifyUpi = async (orderNumber: string) => {
    setSavingId(orderNumber);
    try {
      const res = await fetch("/api/admin/orders", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "VERIFY_UPI",
          orderNumber,
        }),
      });
      if (res.ok) {
        const data = (await res.json()) as { order: OrderRecord };
        setOrders((prev) =>
          prev.map((o) => (o.orderNumber === orderNumber ? data.order : o))
        );
      }
    } finally {
      setSavingId(null);
    }
  };

  if (!authenticated) {
    return (
      <div className="max-w-md mx-auto w-full px-4 py-16">
        <form
          onSubmit={handleLogin}
          className="bg-surface-container-lowest rounded-xl p-6 shadow-sm border border-outline-variant/40 flex flex-col gap-4"
        >
          <h1 className="font-headline-md text-headline-md text-on-surface">
            YCSTORES Admin Desk
          </h1>
          <p className="font-body-sm text-body-sm text-on-surface-variant">
            Sign in with your workshop admin credentials to verify UPI
            transfers, confirm COD orders, and export accounting records.
          </p>
          <div className="flex flex-col gap-1">
            <label
              htmlFor="admin-username"
              className="font-label-md text-label-md text-on-surface-variant"
            >
              Username
            </label>
            <input
              id="admin-username"
              type="text"
              required
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="yogcali"
              className="w-full px-3.5 py-2.5 bg-surface-container-low rounded-lg border border-outline-variant/30"
            />
          </div>
          <div className="flex flex-col gap-1">
            <label
              htmlFor="admin-password"
              className="font-label-md text-label-md text-on-surface-variant"
            >
              Password
            </label>
            <div className="relative flex items-center">
              <input
                id="admin-password"
                type={showPassword ? "text" : "password"}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Admin password"
                className="w-full pl-3.5 pr-12 py-2.5 bg-surface-container-low rounded-lg border border-outline-variant/30"
              />
              <button
                type="button"
                aria-label={showPassword ? "Hide password" : "Show password"}
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute right-2 px-2 py-1 text-on-surface-variant hover:text-primary font-label-sm text-label-sm font-semibold flex items-center gap-1"
              >
                {showPassword ? (
                  <svg
                    className="w-5 h-5"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={1.8}
                    viewBox="0 0 24 24"
                    aria-hidden="true"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M3 3l18 18M10.584 10.587a2 2 0 002.828 2.83M9.363 5.365A9.466 9.466 0 0112 5c4.478 0 8.268 2.943 9.543 7a9.97 9.97 0 01-1.563 3.029m-5.858.908a3 3 0 01-4.243-4.243M9.878 9.878l4.242 4.242M6.228 6.228A10.45 10.45 0 002.457 12c1.274 4.057 5.065 7 9.543 7 1.61 0 3.13-.38 4.48-1.055"
                    />
                  </svg>
                ) : (
                  <svg
                    className="w-5 h-5"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={1.8}
                    viewBox="0 0 24 24"
                    aria-hidden="true"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                    />
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                    />
                  </svg>
                )}
              </button>
            </div>
          </div>
          {authError && (
            <p className="text-error font-body-sm text-body-sm">{authError}</p>
          )}
          <button
            type="submit"
            className="w-full py-3 rounded-xl bg-primary text-on-primary font-label-lg text-label-lg font-bold"
          >
            Sign In
          </button>
        </form>
      </div>
    );
  }

  const visibleOrders =
    filterStatus === "ALL"
      ? orders
      : orders.filter((o) => o.orderStatus === filterStatus);

  return (
    <div className="max-w-[1200px] mx-auto w-full px-4 md:px-10 py-8 pb-24 flex flex-col gap-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="font-headline-lg-mobile md:font-headline-lg text-headline-lg-mobile md:text-headline-lg text-on-surface">
            Workshop Orders ({orders.length})
          </h1>
          <p className="font-body-sm text-body-sm text-on-surface-variant">
            Verify manual UPI UTR references, send WhatsApp confirmations,
            print Bills of Supply, and export CSVs.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={handleRefreshOrders}
            className="px-4 py-2 rounded-lg bg-surface-container text-on-surface hover:bg-surface-container-high font-label-md text-label-md font-semibold"
          >
            Refresh
          </button>
          <button
            type="button"
            onClick={handleExportCsv}
            disabled={orders.length === 0}
            className="px-4 py-2 rounded-lg bg-primary text-on-primary font-label-md text-label-md font-bold disabled:opacity-50"
          >
            Export CSV
          </button>
          <button
            type="button"
            onClick={handleLogout}
            className="px-4 py-2 rounded-lg bg-surface-container text-on-surface font-label-md text-label-md font-semibold"
          >
            Sign Out
          </button>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {["ALL", ...STATUS_OPTIONS].map((status) => (
          <button
            key={status}
            type="button"
            onClick={() => setFilterStatus(status)}
            className={`px-3 py-1.5 rounded-full font-label-sm text-label-sm uppercase tracking-wider font-bold ${
              filterStatus === status
                ? "bg-primary text-on-primary"
                : "bg-surface-container text-on-surface-variant"
            }`}
          >
            {status}
          </button>
        ))}
      </div>

      {visibleOrders.length === 0 ? (
        <div className="bg-surface-container-lowest rounded-xl p-8 text-center border border-outline-variant/30">
          <p className="font-body-md text-body-md text-on-surface-variant">
            No orders found for this filter.
          </p>
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          {visibleOrders.map((order) => (
            <AdminOrderCard
              key={order.orderNumber}
              order={order}
              saving={savingId === order.orderNumber}
              onSave={handleUpdateOrder}
              onVerifyUpi={handleVerifyUpi}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function AdminOrderCard({
  order,
  saving,
  onSave,
  onVerifyUpi,
}: {
  order: OrderRecord;
  saving: boolean;
  onSave: (
    orderNumber: string,
    status: OrderStatusType,
    awb: string,
    courier: string
  ) => Promise<void>;
  onVerifyUpi: (orderNumber: string) => Promise<void>;
}) {
  const [status, setStatus] = useState<OrderStatusType>(order.orderStatus);
  const [awb, setAwb] = useState(order.awbCode ?? "");
  const [courier, setCourier] = useState(order.courierName ?? "");
  const needsUpiVerification =
    order.paymentStatus === "PENDING_UPI_VERIFICATION";

  const sanitizedPhone = order.phone.replace(/\D/g, "").slice(-10);
  const trackUrl =
    typeof window !== "undefined"
      ? `${window.location.origin}/track`
      : "https://ycstores.in/track";

  const paidWaUrl = `https://wa.me/91${sanitizedPhone}?text=${encodeURIComponent(
    `Hi ${order.customerName}, we have verified your UPI payment of ₹${order.totalInr.toLocaleString("en-IN")} for YCSTORES Order ${order.orderNumber} (${order.city}). Track your order anytime at ${trackUrl}`
  )}`;

  const codConfirmWaUrl = `https://wa.me/91${sanitizedPhone}?text=${encodeURIComponent(
    `Hi ${order.customerName}, thank you for placing YCSTORES COD Order ${order.orderNumber} (₹${order.totalInr.toLocaleString("en-IN")}) for delivery to ${order.city}. Please reply YES to confirm cash payment at doorstep.`
  )}`;

  return (
    <div className="bg-surface-container-lowest rounded-xl p-5 shadow-sm border border-outline-variant/40 flex flex-col gap-4">
      <div className="flex items-start justify-between flex-wrap gap-3">
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-mono font-bold text-primary">
              {order.orderNumber}
            </span>
            <span className="px-2 py-0.5 rounded-full bg-surface-container text-on-surface font-label-sm text-label-sm font-semibold">
              {order.city} ({order.pincode})
            </span>
          </div>
          <h2 className="font-headline-sm text-headline-sm text-on-surface font-bold">
            {order.customerName} (+91 {order.phone})
          </h2>
          <p className="font-body-sm text-body-sm text-on-surface-variant">
            {order.addressLine}, {order.city}, {order.state} – {order.pincode}
          </p>
        </div>

        <div className="text-right flex flex-col items-end gap-1">
          <span className="font-headline-sm text-headline-sm text-on-surface font-bold">
            ₹{order.totalInr.toLocaleString("en-IN")}
          </span>
          <span
            className={`px-2.5 py-0.5 rounded-full font-label-sm text-label-sm font-bold ${
              order.paymentStatus === "PAID"
                ? "bg-tertiary-fixed text-on-tertiary-fixed"
                : needsUpiVerification
                  ? "bg-primary-fixed text-on-primary-fixed"
                  : "bg-surface-container text-on-surface-variant"
            }`}
          >
            {order.paymentMethod} • {order.paymentStatus}
          </span>
          {order.upiTransactionRef && (
            <span className="font-mono text-xs text-on-surface bg-surface-container-low px-2 py-0.5 rounded border border-outline-variant/30">
              UTR: {order.upiTransactionRef}
            </span>
          )}
        </div>
      </div>

      <div className="text-body-sm font-body-sm bg-surface-container-low rounded-lg p-3 flex items-center justify-between flex-wrap gap-2">
        <span>
          {order.items
            .map((i) => `${i.productName} × ${i.quantity}`)
            .join(" | ")}
        </span>
        <div className="flex items-center flex-wrap gap-2">
          {needsUpiVerification && (
            <button
              type="button"
              disabled={saving}
              onClick={() => onVerifyUpi(order.orderNumber)}
              className="py-1.5 px-3.5 rounded-lg bg-tertiary text-on-tertiary font-label-md text-label-md font-bold hover:brightness-110 disabled:opacity-60"
            >
              {saving ? "Verifying..." : "✓ Verify UPI & Mark Paid"}
            </button>
          )}
          {order.paymentStatus === "PAID" && sanitizedPhone.length === 10 && (
            <a
              href={paidWaUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="py-1.5 px-3.5 rounded-lg bg-whatsapp text-white font-label-md text-label-md font-bold"
            >
              Send Payment Verified (WA)
            </a>
          )}
          {order.paymentStatus === "COD_PENDING" &&
            sanitizedPhone.length === 10 && (
              <a
                href={codConfirmWaUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="py-1.5 px-3.5 rounded-lg bg-whatsapp text-white font-label-md text-label-md font-bold"
              >
                Confirm COD Order (WA)
              </a>
            )}
          <a
            href={`/orders/${order.orderNumber}`}
            target="_blank"
            rel="noopener noreferrer"
            className="py-1.5 px-3.5 rounded-lg bg-surface-container text-on-surface hover:bg-surface-container-high font-label-md text-label-md font-semibold"
          >
            View / Print Bill
          </a>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 items-end">
        <div className="flex flex-col gap-1">
          <label className="font-label-sm text-label-sm text-outline uppercase">
            Order Status
          </label>
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value as OrderStatusType)}
            className="px-3 py-2 rounded-lg bg-surface-container-low border border-outline-variant/30 font-body-sm text-body-sm"
          >
            {STATUS_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-col gap-1">
          <label className="font-label-sm text-label-sm text-outline uppercase">
            Courier / Rider
          </label>
          <input
            type="text"
            value={courier}
            onChange={(e) => setCourier(e.target.value)}
            placeholder="Direct Local Delivery"
            className="px-3 py-2 rounded-lg bg-surface-container-low border border-outline-variant/30 font-body-sm text-body-sm"
          />
        </div>

        <div className="flex flex-col gap-1">
          <label className="font-label-sm text-label-sm text-outline uppercase">
            AWB / Tracking ID
          </label>
          <input
            type="text"
            value={awb}
            onChange={(e) => setAwb(e.target.value)}
            placeholder="AWB or rider contact"
            className="px-3 py-2 rounded-lg bg-surface-container-low border border-outline-variant/30 font-body-sm text-body-sm"
          />
        </div>

        <button
          type="button"
          disabled={saving}
          onClick={() => onSave(order.orderNumber, status, awb, courier)}
          className="py-2.5 px-4 rounded-lg bg-on-surface hover:bg-primary text-surface font-label-md text-label-md font-bold disabled:opacity-60"
        >
          {saving ? "Saving..." : "Update Order"}
        </button>
      </div>
    </div>
  );
}
