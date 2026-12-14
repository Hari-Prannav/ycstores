import { NextResponse } from "next/server";
import { sendOrderEmail } from "@/lib/email";
import { markOrderPaidByRazorpayOrderId } from "@/lib/orders-store";
import { verifyRazorpayCheckoutSignature } from "@/lib/razorpay";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      razorpay_order_id?: string;
      razorpay_payment_id?: string;
      razorpay_signature?: string;
    };

    const orderId = body.razorpay_order_id ?? "";
    const paymentId = body.razorpay_payment_id ?? "";
    const signature = body.razorpay_signature ?? "";

    if (!verifyRazorpayCheckoutSignature(orderId, paymentId, signature)) {
      return NextResponse.json(
        { error: "Invalid Razorpay payment signature." },
        { status: 400 }
      );
    }

    const updated = await markOrderPaidByRazorpayOrderId(orderId, paymentId);
    if (!updated) {
      return NextResponse.json({ error: "Order not found." }, { status: 404 });
    }

    await sendOrderEmail(updated);
    return NextResponse.json({ ok: true, orderNumber: updated.orderNumber });
  } catch {
    return NextResponse.json(
      { error: "Payment verification failed." },
      { status: 500 }
    );
  }
}
