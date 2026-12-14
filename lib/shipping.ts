import { FALLBACK_CATALOG } from "@/lib/catalog";
import { LOCAL_DELIVERY_CONFIG, isShiprocketConfigured } from "@/lib/config";

export interface ShippingQuoteItemInput {
  sku: string;
  quantity: number;
}

export interface ShippingQuoteResult {
  serviceable: boolean;
  pincode: string;
  city: string;
  state: string;
  deliveryMethod: "DIRECT_LOCAL_DELIVERY" | "SHIPROCKET_COURIER" | "UNAVAILABLE";
  courierName: string;
  estimatedDays: string;
  totalWeightKg: number;
  shippingFee: number;
  codAvailable: boolean;
  codFee: number;
  message?: string;
  source: "shiprocket_live" | "direct_local";
}

const SKU_WEIGHT_KG: Record<string, number> = {
  "YC-PAR-SML-NAT": 0.9,
  "YC-PAR-MED-NAT": 2.2,
};

export const UNSERVICEABLE_OUTSTATION_MESSAGE =
  "Currently we offer direct delivery & COD in Bangalore (560xxx) and Chennai (600xxx). For other cities, message us on WhatsApp (+91 8660849273) for a custom courier quote.";

export function isValidIndianPincode(pincode: string): boolean {
  return /^[1-9][0-9]{5}$/.test(pincode.trim());
}

export function isLocalDirectPincode(pincode: string): boolean {
  const clean = pincode.trim();
  return /^560[0-9]{3}$/.test(clean) || /^600[0-9]{3}$/.test(clean);
}

export function calculateCartWeightKg(items: ShippingQuoteItemInput[]): number {
  const total = items.reduce((sum, item) => {
    const unitWeight = SKU_WEIGHT_KG[item.sku] ?? 1.5;
    const qty = Math.max(1, Math.min(10, Math.floor(item.quantity)));
    return sum + unitWeight * qty;
  }, 0);
  return Math.max(0.5, Number(total.toFixed(2)));
}

export function calculateSubtotalFromCatalog(items: ShippingQuoteItemInput[]): {
  subtotalInr: number;
  validItems: {
    sku: string;
    quantity: number;
    unitPriceInr: number;
    name: string;
    variantLabel: string;
    variantId: string;
  }[];
} {
  const allVariants = FALLBACK_CATALOG.flatMap((p) =>
    p.variants.map((v) => ({
      productName: p.name,
      variant: v,
    }))
  );

  const validItems: {
    sku: string;
    quantity: number;
    unitPriceInr: number;
    name: string;
    variantLabel: string;
    variantId: string;
  }[] = [];

  for (const item of items) {
    const match = allVariants.find((entry) => entry.variant.sku === item.sku);
    if (!match) continue;
    const qty = Math.max(1, Math.min(10, Math.floor(item.quantity)));
    validItems.push({
      sku: match.variant.sku,
      quantity: qty,
      unitPriceInr: match.variant.priceInr,
      name: match.productName,
      variantLabel: match.variant.label,
      variantId: match.variant.id,
    });
  }

  const subtotalInr = validItems.reduce(
    (sum, i) => sum + i.unitPriceInr * i.quantity,
    0
  );

  return { subtotalInr, validItems };
}

async function fetchShiprocketQuote(
  pincode: string,
  weightKg: number,
  declaredValueInr: number
): Promise<ShippingQuoteResult | null> {
  if (!isShiprocketConfigured()) {
    return null;
  }

  const email = process.env.SHIPROCKET_EMAIL!;
  const password = process.env.SHIPROCKET_PASSWORD!;
  const pickupPincode = process.env.SHIPROCKET_PICKUP_PINCODE!;

  try {
    const authRes = await fetch(
      "https://apiv2.shiprocket.in/v1/external/auth/login",
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
        cache: "no-store",
      }
    );
    if (!authRes.ok) return null;
    const authData = (await authRes.json()) as { token?: string };
    if (!authData.token) return null;

    const queryPrepaid = new URLSearchParams({
      pickup_postcode: pickupPincode,
      delivery_postcode: pincode,
      weight: String(weightKg),
      cod: "0",
      declared_value: String(declaredValueInr),
    });

    const queryCod = new URLSearchParams({
      pickup_postcode: pickupPincode,
      delivery_postcode: pincode,
      weight: String(weightKg),
      cod: "1",
      declared_value: String(declaredValueInr),
    });

    const [prepaidRes, codRes] = await Promise.all([
      fetch(
        `https://apiv2.shiprocket.in/v1/external/courier/serviceability/?${queryPrepaid}`,
        {
          headers: { Authorization: `Bearer ${authData.token}` },
          cache: "no-store",
        }
      ),
      fetch(
        `https://apiv2.shiprocket.in/v1/external/courier/serviceability/?${queryCod}`,
        {
          headers: { Authorization: `Bearer ${authData.token}` },
          cache: "no-store",
        }
      ),
    ]);

    if (!prepaidRes.ok) return null;
    const prepaidJson = (await prepaidRes.json()) as {
      data?: {
        available_courier_companies?: Array<{
          courier_name: string;
          rate: number;
          cod_charges: number;
          etd?: string;
          city?: string;
          state?: string;
        }>;
      };
    };

    const couriers = prepaidJson.data?.available_courier_companies ?? [];
    if (couriers.length === 0) {
      return {
        serviceable: false,
        pincode,
        city: "",
        state: "",
        deliveryMethod: "UNAVAILABLE",
        courierName: "Unavailable",
        estimatedDays: "N/A",
        totalWeightKg: weightKg,
        shippingFee: 0,
        codAvailable: false,
        codFee: 0,
        message: "Courier partner does not currently service this PIN code.",
        source: "shiprocket_live",
      };
    }

    const bestPrepaid = [...couriers].sort((a, b) => a.rate - b.rate)[0];
    let codCharge = 0;
    let codAvailable = false;

    if (codRes.ok) {
      const codJson = (await codRes.json()) as typeof prepaidJson;
      const codCouriers = codJson.data?.available_courier_companies ?? [];
      if (codCouriers.length > 0) {
        codAvailable = true;
        const bestCod = [...codCouriers].sort((a, b) => a.rate - b.rate)[0];
        const codTotalRate = Math.ceil(bestCod.rate);
        codCharge = Math.max(
          0,
          Math.ceil(bestCod.cod_charges ?? codTotalRate - bestPrepaid.rate)
        );
      }
    }

    return {
      serviceable: true,
      pincode,
      city: bestPrepaid.city || "",
      state: bestPrepaid.state || "",
      deliveryMethod: "SHIPROCKET_COURIER",
      courierName: bestPrepaid.courier_name,
      estimatedDays: bestPrepaid.etd || "4–7 days",
      totalWeightKg: weightKg,
      shippingFee: Math.ceil(bestPrepaid.rate),
      codAvailable,
      codFee: codCharge,
      source: "shiprocket_live",
    };
  } catch {
    return null;
  }
}

export async function getDeliveryQuote(
  pincode: string,
  items: ShippingQuoteItemInput[]
): Promise<ShippingQuoteResult> {
  const cleanPin = pincode.trim();
  if (!isValidIndianPincode(cleanPin)) {
    throw new Error("Please enter a valid 6-digit Indian PIN code.");
  }

  const weightKg = calculateCartWeightKg(items);
  const { subtotalInr } = calculateSubtotalFromCatalog(items);

  const live = await fetchShiprocketQuote(cleanPin, weightKg, subtotalInr);
  if (live) return live;

  if (cleanPin.startsWith("560")) {
    return {
      serviceable: true,
      pincode: cleanPin,
      city: "Bangalore",
      state: "Karnataka",
      deliveryMethod: "DIRECT_LOCAL_DELIVERY",
      courierName: "Direct Local Delivery (Bangalore)",
      estimatedDays: "2–4 days (ready stock) / 15–18 days (made-to-order)",
      totalWeightKg: weightKg,
      shippingFee: LOCAL_DELIVERY_CONFIG.shippingFee,
      codAvailable: true,
      codFee: LOCAL_DELIVERY_CONFIG.codFee,
      source: "direct_local",
    };
  }

  if (cleanPin.startsWith("600")) {
    return {
      serviceable: true,
      pincode: cleanPin,
      city: "Chennai",
      state: "Tamil Nadu",
      deliveryMethod: "DIRECT_LOCAL_DELIVERY",
      courierName: "Direct Local Delivery (Chennai)",
      estimatedDays: "2–4 days (ready stock) / 15–18 days (made-to-order)",
      totalWeightKg: weightKg,
      shippingFee: LOCAL_DELIVERY_CONFIG.shippingFee,
      codAvailable: true,
      codFee: LOCAL_DELIVERY_CONFIG.codFee,
      source: "direct_local",
    };
  }

  return {
    serviceable: false,
    pincode: cleanPin,
    city: "",
    state: "",
    deliveryMethod: "UNAVAILABLE",
    courierName: "Custom Courier Quote Required",
    estimatedDays: "Custom quote via WhatsApp",
    totalWeightKg: weightKg,
    shippingFee: 0,
    codAvailable: false,
    codFee: 0,
    message: UNSERVICEABLE_OUTSTATION_MESSAGE,
    source: "direct_local",
  };
}
