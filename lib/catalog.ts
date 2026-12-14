import { STORE_CONFIG } from "@/lib/config";
import { prisma } from "@/lib/prisma";

export const BRAND = {
  name: STORE_CONFIG.STORE_NAME,
  displayName: "Ycstores",
  email: STORE_CONFIG.SUPPORT_EMAIL,
  phone: STORE_CONFIG.WHATSAPP_NUMBER.replace(/^91/, ""),
  phoneE164: STORE_CONFIG.SUPPORT_PHONE,
  whatsappNumber: STORE_CONFIG.WHATSAPP_NUMBER,
  workshopAddress: STORE_CONFIG.WORKSHOP_ADDRESS,
  workshopMapUrl: STORE_CONFIG.WORKSHOP_MAP_URL,
  dispatchLabel: "2–4 days (ready stock) / 15–18 days (made-to-order)",
  loadLimitKg: 100,
  woodSummary: "Teak wood bases & Beech wood handles",
  finish: "Natural wood",
  shippingPolicySummary: `Direct delivery & COD in Bangalore (560xxx) & Chennai (600xxx) — ₹${STORE_CONFIG.LOCAL_DELIVERY_FEE} delivery, +₹${STORE_CONFIG.LOCAL_COD_FEE} COD`,
  codPolicySummary: "Country of Origin: India • 100 kg Static Load Tested",
} as const;

export function buildWhatsAppUrl(message: string): string {
  return `https://wa.me/${BRAND.whatsappNumber}?text=${encodeURIComponent(message)}`;
}

export function buildGmailUrl(subject = "YCSTORES Inquiry", body = ""): string {
  const params = new URLSearchParams({
    view: "cm",
    fs: "1",
    to: BRAND.email,
    su: subject,
  });
  if (body) {
    params.set("body", body);
  }
  return `https://mail.google.com/mail/?${params.toString()}`;
}

export interface CatalogVariant {
  id: string;
  sku: string;
  label: string;
  lengthCm: number;
  widthCm: number;
  heightCm: number;
  gripDiameterCm: number;
  priceInr: number;
  stockQty: number;
  isMadeToOrder: boolean;
}

export interface CatalogProduct {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  description: string;
  woodBase: string;
  woodHandle: string;
  finish: string;
  loadLimitKg: number;
  dispatchDaysMin: number;
  dispatchDaysMax: number;
  images: string[];
  variants: CatalogVariant[];
}

export const FALLBACK_CATALOG: CatalogProduct[] = [
  {
    id: "fallback-small",
    slug: "small-parallettes",
    name: "Small Parallettes (14 cm)",
    tagline: "Compact travel pair for handstands & L-sits",
    description:
      "Solid teak wood bases paired with lathe-turned natural beech handles. Hand-sanded for chalk-free palm traction and fitted with high-grip rubber feet.",
    woodBase: "Teak wood",
    woodHandle: "Beech wood",
    finish: "Natural wood",
    loadLimitKg: 100,
    dispatchDaysMin: 15,
    dispatchDaysMax: 18,
    images: [
      "/images/small-parallettes.jpeg",
      "/images/joinery-mortise.jpeg",
      "/images/hero-workshop.jpeg",
    ],
    variants: [
      {
        id: "fallback-var-small",
        sku: "YC-PAR-SML-NAT",
        label: "Small • 14 cm (Natural Wood)",
        lengthCm: 14,
        widthCm: 12,
        heightCm: 10,
        gripDiameterCm: 3.0,
        priceInr: 649,
        stockQty: 5,
        isMadeToOrder: true,
      },
    ],
  },
  {
    id: "fallback-medium",
    slug: "medium-parallettes",
    name: "Medium Parallettes (50 cm)",
    tagline: "Full-length rig for planches, push-ups & deep dips",
    description:
      "Extended 50 cm natural beech bar anchored into solid teak bases. Built for neutral wrist alignment, dynamic transfers, and 100 kg tested stability.",
    woodBase: "Teak wood",
    woodHandle: "Beech wood",
    finish: "Natural wood",
    loadLimitKg: 100,
    dispatchDaysMin: 15,
    dispatchDaysMax: 18,
    images: [
      "/images/medium-pair-sand.jpeg",
      "/images/medium-parallettes.jpg",
      "/images/joinery-mortise.jpeg",
    ],
    variants: [
      {
        id: "fallback-var-medium",
        sku: "YC-PAR-MED-NAT",
        label: "Medium • 50 cm (Natural Wood)",
        lengthCm: 50,
        widthCm: 13.7,
        heightCm: 10.9,
        gripDiameterCm: 3.8,
        priceInr: 1299,
        stockQty: 5,
        isMadeToOrder: true,
      },
    ],
  },
];

export async function getCatalogProducts(): Promise<CatalogProduct[]> {
  if (!process.env.DATABASE_URL) {
    return FALLBACK_CATALOG;
  }
  try {
    const products = await prisma.product.findMany({
      where: { isActive: true },
      include: { variants: true },
      orderBy: { createdAt: "asc" },
    });
    if (products.length === 0) {
      return FALLBACK_CATALOG;
    }
    return products;
  } catch {
    return FALLBACK_CATALOG;
  }
}
