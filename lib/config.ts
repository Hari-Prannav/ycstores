export type PaymentModeFlag = "MANUAL_UPI" | "RAZORPAY";

function parsePositiveFee(raw: string | undefined, fallback: number): number {
  const n = Number(raw);
  return Number.isFinite(n) && n >= 0 ? n : fallback;
}

export const STORE_CONFIG = {
  STORE_NAME: process.env.NEXT_PUBLIC_BRAND_NAME || "YCSTORES",
  UPI_ID: process.env.NEXT_PUBLIC_UPI_ID || "8660849273@yapl",
  UPI_PAYEE_NAME: process.env.NEXT_PUBLIC_UPI_PAYEE_NAME || "YCSTORES",
  SUPPORT_PHONE: process.env.NEXT_PUBLIC_SUPPORT_PHONE || "+91 8660849273",
  WHATSAPP_NUMBER: process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "918660849273",
  SUPPORT_EMAIL:
    process.env.NEXT_PUBLIC_CONTACT_EMAIL || "yogcalisthenics@gmail.com",
  WORKSHOP_ADDRESS:
    process.env.NEXT_PUBLIC_WORKSHOP_ADDRESS ||
    "76/3, Begur - Koppa Rd, opp. to Mango Acres, Hullahalli, Bengaluru, Karnataka 560083",
  WORKSHOP_MAP_URL:
    process.env.NEXT_PUBLIC_WORKSHOP_MAP_URL ||
    "https://maps.app.goo.gl/VjRD4e3B2pqHUHjW6?g_st=aw",
  PAYMENT_MODE: (process.env.NEXT_PUBLIC_PAYMENT_MODE === "RAZORPAY"
    ? "RAZORPAY"
    : "MANUAL_UPI") as PaymentModeFlag,
  LOCAL_DELIVERY_FEE: parsePositiveFee(
    process.env.NEXT_PUBLIC_LOCAL_DELIVERY_FEE,
    99
  ),
  LOCAL_COD_FEE: parsePositiveFee(process.env.NEXT_PUBLIC_LOCAL_COD_FEE, 50),
} as const;

export const PAYMENT_MODE: PaymentModeFlag = STORE_CONFIG.PAYMENT_MODE;

export const UPI_CONFIG = {
  id: STORE_CONFIG.UPI_ID,
  payeeName: STORE_CONFIG.UPI_PAYEE_NAME,
  qrImagePath: "/images/upi-qr.png",
} as const;

export const LOCAL_DELIVERY_CONFIG = {
  shippingFee: STORE_CONFIG.LOCAL_DELIVERY_FEE,
  codFee: STORE_CONFIG.LOCAL_COD_FEE,
} as const;

export function buildUpiPayUri(totalAmountInr: number): string {
  const params = new URLSearchParams({
    pa: STORE_CONFIG.UPI_ID,
    pn: STORE_CONFIG.UPI_PAYEE_NAME,
    am: totalAmountInr.toFixed(2),
    cu: "INR",
    tn: "YCSTORES-ORDER",
  });
  return `upi://pay?${params.toString()}`;
}

export function isShiprocketConfigured(): boolean {
  return Boolean(
    process.env.SHIPROCKET_EMAIL &&
      process.env.SHIPROCKET_PASSWORD &&
      process.env.SHIPROCKET_PICKUP_PINCODE
  );
}

export function isRazorpayConfigured(): boolean {
  return Boolean(
    process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET
  );
}
