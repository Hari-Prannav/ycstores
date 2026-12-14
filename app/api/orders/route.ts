import { after, NextResponse } from "next/server";
import { PAYMENT_MODE } from "@/lib/config";
import { sendOrderEmail } from "@/lib/email";
import {
  createOrderRecord,
  generateOrderNumber,
} from "@/lib/orders-store";
import { createRazorpayOrder } from "@/lib/razorpay";
import {
  calculateSubtotalFromCatalog,
  getDeliveryQuote,
  isValidIndianPincode,
  UNSERVICEABLE_OUTSTATION_MESSAGE,
  type ShippingQuoteItemInput,
} from "@/lib/shipping";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      customerName?: string;
      phone?: string;
      email?: string;
      addressLine?: string;
      pincode?: string;
      city?: string;
      state?: string;
      paymentMethod?: "UPI" | "UPI_MANUAL" | "COD";
      upiTransactionRef?: string;
      items?: ShippingQuoteItemInput[];
    };

    const customerName = body.customerName?.trim() ?? "";
    const phone = (body.phone ?? "").replace(/\D/g, "").slice(-10);
    const email = body.email?.trim() || undefined;
    const addressLine = body.addressLine?.trim() ?? "";
    const pincode = body.pincode?.trim() ?? "";
    const city = body.city?.trim() ?? "";
    const state = body.state?.trim() ?? "";
    const isCod = body.paymentMethod === "COD";
    const upiTransactionRef = body.upiTransactionRef?.trim() || undefined;

    if (!customerName || !/^[6-9][0-9]{9}$/.test(phone)) {
      return NextResponse.json(
        { error: "Valid recipient name and 10-digit mobile number are required." },
        { status: 400 }
      );
    }

    if (!isValidIndianPincode(pincode) || !city || !state || !addressLine) {
      return NextResponse.json(
        { error: "Complete shipping address and valid 6-digit PIN code are required." },
        { status: 400 }
      );
    }

    if (!Array.isArray(body.items) || body.items.length === 0) {
      return NextResponse.json(
        { error: "Cart cannot be empty." },
        { status: 400 }
      );
    }

    const { subtotalInr, validItems } = calculateSubtotalFromCatalog(body.items);
    if (validItems.length === 0 || subtotalInr <= 0) {
      return NextResponse.json(
        { error: "No valid catalog items found in order." },
        { status: 400 }
      );
    }

    const quote = await getDeliveryQuote(pincode, validItems);
    if (!quote.serviceable) {
      return NextResponse.json(
        { error: quote.message || UNSERVICEABLE_OUTSTATION_MESSAGE },
        { status: 400 }
      );
    }

    if (isCod && !quote.codAvailable) {
      return NextResponse.json(
        { error: "Cash on Delivery is not available for this PIN code." },
        { status: 400 }
      );
    }

    const shippingInr = quote.shippingFee;
    const codFeeInr = isCod ? quote.codFee : 0;
    const totalInr = subtotalInr + shippingInr + codFeeInr;

    const orderNumber = generateOrderNumber();

    if (isCod) {
      const created = await createOrderRecord({
        orderNumber,
        customerName,
        phone,
        email,
        addressLine,
        pincode,
        city,
        state,
        paymentMethod: "COD",
        paymentStatus: "COD_PENDING",
        subtotalInr,
        shippingInr,
        codFeeInr,
        totalInr,
        courierName: quote.courierName,
        items: validItems.map((i) => ({
          variantId: i.variantId,
          sku: i.sku,
          productName: i.name,
          variantLabel: i.variantLabel,
          unitPriceInr: i.unitPriceInr,
          quantity: i.quantity,
        })),
      });

      after(async () => {
        try {
          await sendOrderEmail(created);
        } catch {
          // Non-blocking email alert
        }
      });

      return NextResponse.json({
        orderNumber: created.orderNumber,
        totalInr: created.totalInr,
        paymentMode: "cod",
      });
    }

    if (PAYMENT_MODE === "MANUAL_UPI") {
      const created = await createOrderRecord({
        orderNumber,
        customerName,
        phone,
        email,
        addressLine,
        pincode,
        city,
        state,
        paymentMethod: "UPI_MANUAL",
        paymentStatus: "PENDING_UPI_VERIFICATION",
        subtotalInr,
        shippingInr,
        codFeeInr: 0,
        totalInr,
        upiTransactionRef,
        courierName: quote.courierName,
        items: validItems.map((i) => ({
          variantId: i.variantId,
          sku: i.sku,
          productName: i.name,
          variantLabel: i.variantLabel,
          unitPriceInr: i.unitPriceInr,
          quantity: i.quantity,
        })),
      });

      after(async () => {
        try {
          await sendOrderEmail(created);
        } catch {
          // Non-blocking email alert
        }
      });

      return NextResponse.json({
        orderNumber: created.orderNumber,
        totalInr: created.totalInr,
        paymentMode: "manual_upi",
      });
    }

    // Razorpay mode (preserved behind NEXT_PUBLIC_PAYMENT_MODE="RAZORPAY")
    const razorpayOrder = await createRazorpayOrder(orderNumber, totalInr);

    const created = await createOrderRecord({
      orderNumber,
      customerName,
      phone,
      email,
      addressLine,
      pincode,
      city,
      state,
      paymentMethod: "UPI",
      paymentStatus: "PENDING",
      subtotalInr,
      shippingInr,
      codFeeInr: 0,
      totalInr,
      courierName: quote.courierName,
      razorpayOrderId: razorpayOrder?.orderId,
      items: validItems.map((i) => ({
        variantId: i.variantId,
        sku: i.sku,
        productName: i.name,
        variantLabel: i.variantLabel,
        unitPriceInr: i.unitPriceInr,
        quantity: i.quantity,
      })),
    });

    return NextResponse.json({
      orderNumber: created.orderNumber,
      totalInr: created.totalInr,
      paymentMode: razorpayOrder ? "razorpay" : "manual_upi",
      razorpay: razorpayOrder ?? undefined,
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to create order.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
