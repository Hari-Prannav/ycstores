import fs from "fs/promises";
import os from "os";
import path from "path";
import { prisma } from "@/lib/prisma";

export type OrderPaymentMethod = "UPI" | "UPI_MANUAL" | "COD";
export type OrderPaymentStatus =
  | "PENDING"
  | "PENDING_UPI_VERIFICATION"
  | "PAID"
  | "COD_PENDING"
  | "FAILED"
  | "REFUNDED";
export type OrderStatusType =
  | "PENDING"
  | "CONFIRMED"
  | "CRAFTING"
  | "SHIPPED"
  | "DELIVERED"
  | "CANCELLED";

export interface OrderItemRecord {
  sku: string;
  productName: string;
  variantLabel: string;
  unitPriceInr: number;
  quantity: number;
}

export interface OrderRecord {
  id: string;
  orderNumber: string;
  customerName: string;
  phone: string;
  email: string | null;
  addressLine: string;
  pincode: string;
  city: string;
  state: string;
  paymentMethod: OrderPaymentMethod;
  paymentStatus: OrderPaymentStatus;
  orderStatus: OrderStatusType;
  subtotalInr: number;
  shippingInr: number;
  codFeeInr: number;
  totalInr: number;
  upiTransactionRef: string | null;
  razorpayOrderId: string | null;
  razorpayPaymentId: string | null;
  awbCode: string | null;
  courierName: string | null;
  createdAt: string;
  items: OrderItemRecord[];
}

const DEV_STORE_PATH = path.join(os.tmpdir(), "ycstores-dev-orders.json");

function hasDatabase(): boolean {
  return Boolean(process.env.DATABASE_URL);
}

async function readDevOrders(): Promise<OrderRecord[]> {
  try {
    const raw = await fs.readFile(DEV_STORE_PATH, "utf8");
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

async function writeDevOrders(orders: OrderRecord[]): Promise<void> {
  await fs.writeFile(DEV_STORE_PATH, JSON.stringify(orders, null, 2), "utf8");
}

function mapPrismaOrder(order: {
  id: string;
  orderNumber: string;
  customerName: string;
  phone: string;
  email: string | null;
  addressLine: string;
  pincode: string;
  city: string;
  state: string;
  paymentMethod: OrderPaymentMethod;
  paymentStatus: OrderPaymentStatus;
  orderStatus: OrderStatusType;
  subtotalInr: number;
  shippingInr: number;
  codFeeInr: number;
  totalInr: number;
  upiTransactionRef: string | null;
  razorpayOrderId: string | null;
  razorpayPaymentId: string | null;
  awbCode: string | null;
  courierName: string | null;
  createdAt: Date;
  items: Array<{
    productName: string;
    variantLabel: string;
    unitPriceInr: number;
    quantity: number;
    variant: { sku: string };
  }>;
}): OrderRecord {
  return {
    id: order.id,
    orderNumber: order.orderNumber,
    customerName: order.customerName,
    phone: order.phone,
    email: order.email,
    addressLine: order.addressLine,
    pincode: order.pincode,
    city: order.city,
    state: order.state,
    paymentMethod: order.paymentMethod,
    paymentStatus: order.paymentStatus,
    orderStatus: order.orderStatus,
    subtotalInr: order.subtotalInr,
    shippingInr: order.shippingInr,
    codFeeInr: order.codFeeInr,
    totalInr: order.totalInr,
    upiTransactionRef: order.upiTransactionRef,
    razorpayOrderId: order.razorpayOrderId,
    razorpayPaymentId: order.razorpayPaymentId,
    awbCode: order.awbCode,
    courierName: order.courierName,
    createdAt: order.createdAt.toISOString(),
    items: order.items.map((i) => ({
      sku: i.variant.sku,
      productName: i.productName,
      variantLabel: i.variantLabel,
      unitPriceInr: i.unitPriceInr,
      quantity: i.quantity,
    })),
  };
}

export function generateOrderNumber(): string {
  const now = new Date();
  const y = String(now.getFullYear()).slice(-2);
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  const rand = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `YC-${y}${m}${d}-${rand}`;
}

export async function createOrderRecord(input: {
  orderNumber: string;
  customerName: string;
  phone: string;
  email?: string;
  addressLine: string;
  pincode: string;
  city: string;
  state: string;
  paymentMethod: OrderPaymentMethod;
  paymentStatus: OrderPaymentStatus;
  subtotalInr: number;
  shippingInr: number;
  codFeeInr: number;
  totalInr: number;
  upiTransactionRef?: string;
  courierName?: string;
  razorpayOrderId?: string;
  items: Array<{
    variantId: string;
    sku: string;
    productName: string;
    variantLabel: string;
    unitPriceInr: number;
    quantity: number;
  }>;
}): Promise<OrderRecord> {
  const initialOrderStatus: OrderStatusType =
    input.paymentMethod === "COD" ? "CONFIRMED" : "PENDING";

  if (!hasDatabase()) {
    const orders = await readDevOrders();
    const record: OrderRecord = {
      id: `dev_${Date.now()}`,
      orderNumber: input.orderNumber,
      customerName: input.customerName,
      phone: input.phone,
      email: input.email ?? null,
      addressLine: input.addressLine,
      pincode: input.pincode,
      city: input.city,
      state: input.state,
      paymentMethod: input.paymentMethod,
      paymentStatus: input.paymentStatus,
      orderStatus: initialOrderStatus,
      subtotalInr: input.subtotalInr,
      shippingInr: input.shippingInr,
      codFeeInr: input.codFeeInr,
      totalInr: input.totalInr,
      upiTransactionRef: input.upiTransactionRef ?? null,
      razorpayOrderId: input.razorpayOrderId ?? null,
      razorpayPaymentId: null,
      awbCode: null,
      courierName: input.courierName ?? null,
      createdAt: new Date().toISOString(),
      items: input.items.map((i) => ({
        sku: i.sku,
        productName: i.productName,
        variantLabel: i.variantLabel,
        unitPriceInr: i.unitPriceInr,
        quantity: i.quantity,
      })),
    };
    orders.unshift(record);
    await writeDevOrders(orders);
    return record;
  }

  const skus = input.items.map((i) => i.sku);
  const dbVariants = await prisma.productVariant.findMany({
    where: { sku: { in: skus } },
  });
  const skuToDbVariant = new Map(dbVariants.map((v) => [v.sku, v]));

  const created = await prisma.order.create({
    data: {
      orderNumber: input.orderNumber,
      customerName: input.customerName,
      phone: input.phone,
      email: input.email ?? null,
      addressLine: input.addressLine,
      pincode: input.pincode,
      city: input.city,
      state: input.state,
      paymentMethod: input.paymentMethod,
      paymentStatus: input.paymentStatus,
      orderStatus: initialOrderStatus,
      subtotalInr: input.subtotalInr,
      shippingInr: input.shippingInr,
      codFeeInr: input.codFeeInr,
      totalInr: input.totalInr,
      upiTransactionRef: input.upiTransactionRef ?? null,
      courierName: input.courierName ?? null,
      razorpayOrderId: input.razorpayOrderId ?? null,
      items: {
        create: input.items.map((item) => {
          const dbVar = skuToDbVariant.get(item.sku);
          if (!dbVar) {
            throw new Error(`Variant SKU ${item.sku} is not seeded in database.`);
          }
          return {
            variantId: dbVar.id,
            productName: item.productName,
            variantLabel: item.variantLabel,
            unitPriceInr: dbVar.priceInr,
            quantity: item.quantity,
          };
        }),
      },
    },
    include: {
      items: { include: { variant: true } },
    },
  });

  return mapPrismaOrder(created);
}

export async function getOrderByNumber(
  orderNumber: string
): Promise<OrderRecord | null> {
  const clean = orderNumber.trim().toUpperCase();
  if (!hasDatabase()) {
    const orders = await readDevOrders();
    return orders.find((o) => o.orderNumber.toUpperCase() === clean) ?? null;
  }

  const order = await prisma.order.findUnique({
    where: { orderNumber: clean },
    include: { items: { include: { variant: true } } },
  });
  if (!order) return null;

  return mapPrismaOrder(order);
}

export async function findOrderForTracking(
  orderNumber: string,
  phone: string
): Promise<OrderRecord | null> {
  const order = await getOrderByNumber(orderNumber);
  if (!order) return null;
  const cleanPhone = phone.replace(/\D/g, "").slice(-10);
  const orderPhone = order.phone.replace(/\D/g, "").slice(-10);
  return cleanPhone && cleanPhone === orderPhone ? order : null;
}

export async function markOrderPaidByRazorpayOrderId(
  razorpayOrderId: string,
  razorpayPaymentId: string
): Promise<OrderRecord | null> {
  if (!hasDatabase()) {
    const orders = await readDevOrders();
    const idx = orders.findIndex((o) => o.razorpayOrderId === razorpayOrderId);
    if (idx === -1) return null;
    if (orders[idx].paymentStatus === "PAID") return orders[idx];
    orders[idx].paymentStatus = "PAID";
    orders[idx].orderStatus = "CONFIRMED";
    orders[idx].razorpayPaymentId = razorpayPaymentId;
    await writeDevOrders(orders);
    return orders[idx];
  }

  const existing = await prisma.order.findUnique({
    where: { razorpayOrderId },
    include: { items: { include: { variant: true } } },
  });
  if (!existing) return null;

  if (existing.paymentStatus !== "PAID") {
    await prisma.order.update({
      where: { id: existing.id },
      data: {
        paymentStatus: "PAID",
        orderStatus: "CONFIRMED",
        razorpayPaymentId,
      },
    });
  }

  return getOrderByNumber(existing.orderNumber);
}

export async function verifyManualUpiOrder(
  orderNumber: string
): Promise<OrderRecord | null> {
  const clean = orderNumber.trim().toUpperCase();
  if (!hasDatabase()) {
    const orders = await readDevOrders();
    const idx = orders.findIndex((o) => o.orderNumber.toUpperCase() === clean);
    if (idx === -1) return null;
    orders[idx].paymentStatus = "PAID";
    if (orders[idx].orderStatus === "PENDING") {
      orders[idx].orderStatus = "CONFIRMED";
    }
    await writeDevOrders(orders);
    return orders[idx];
  }

  const existing = await prisma.order.findUnique({
    where: { orderNumber: clean },
  });
  if (!existing) return null;

  await prisma.order.update({
    where: { id: existing.id },
    data: {
      paymentStatus: "PAID",
      ...(existing.orderStatus === "PENDING"
        ? { orderStatus: "CONFIRMED" }
        : {}),
    },
  });

  return getOrderByNumber(clean);
}

export async function listAllOrders(): Promise<OrderRecord[]> {
  if (!hasDatabase()) {
    return readDevOrders();
  }

  const orders = await prisma.order.findMany({
    include: { items: { include: { variant: true } } },
    orderBy: { createdAt: "desc" },
    take: 100,
  });

  return orders.map(mapPrismaOrder);
}

export async function updateOrderStatusAndAwb(input: {
  orderNumber: string;
  orderStatus: OrderStatusType;
  awbCode?: string;
  courierName?: string;
}): Promise<OrderRecord | null> {
  const clean = input.orderNumber.trim().toUpperCase();
  if (!hasDatabase()) {
    const orders = await readDevOrders();
    const idx = orders.findIndex((o) => o.orderNumber.toUpperCase() === clean);
    if (idx === -1) return null;
    orders[idx].orderStatus = input.orderStatus;
    if (input.awbCode !== undefined) {
      orders[idx].awbCode = input.awbCode.trim() || null;
    }
    if (input.courierName !== undefined) {
      orders[idx].courierName = input.courierName.trim() || null;
    }
    await writeDevOrders(orders);
    return orders[idx];
  }

  await prisma.order.update({
    where: { orderNumber: clean },
    data: {
      orderStatus: input.orderStatus,
      ...(input.awbCode !== undefined
        ? { awbCode: input.awbCode.trim() || null }
        : {}),
      ...(input.courierName !== undefined
        ? { courierName: input.courierName.trim() || null }
        : {}),
    },
  });

  return getOrderByNumber(clean);
}
