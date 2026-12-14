import { NextResponse } from "next/server";
import { sendOrderEmail } from "@/lib/email";
import { markOrderPaidByRazorpayOrderId } from "@/lib/orders-store";
import { verifyRazorpayWebhookSignature } from "@/lib/razorpay";

export async function POST(request: Request) {
  const signature = request.headers.get("x-razorpay-signature") ?? "";
  const rawBody = await request.text();

  if (!verifyRazorpayWebhookSignature(rawBody, signature)) {
    return NextResponse.json(
      { error: "Invalid webhook signature." },
      { status: 400 }
    );
  }

  try {
    const event = JSON.parse(rawBody) as {
      event?: string;
      payload?: {
        payment?: {
          entity?: {
            id?: string;
            order_id?: string;
          };
        };
      };
    };

    if (event.event === "payment.captured") {
      const paymentEntity = event.payload?.payment?.entity;
      const rzpOrderId = paymentEntity?.order_id;
      const rzpPaymentId = paymentEntity?.id;
      if (rzpOrderId && rzpPaymentId) {
        const updated = await markOrderPaidByRazorpayOrderId(
          rzpOrderId,
          rzpPaymentId
        );
        if (updated) {
          await sendOrderEmail(updated);
        }
      }
    }

    return NextResponse.json({ received: true });
  } catch {
    return NextResponse.json(
      { error: "Malformed webhook payload." },
      { status: 400 }
    );
  }
}
