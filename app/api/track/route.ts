import { NextResponse } from "next/server";
import { findOrderForTracking } from "@/lib/orders-store";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      orderNumber?: string;
      phone?: string;
    };

    const orderNumber = body.orderNumber?.trim() ?? "";
    const phone = body.phone?.trim() ?? "";

    if (!orderNumber || phone.replace(/\D/g, "").length < 10) {
      return NextResponse.json(
        { error: "Enter your Order ID and 10-digit mobile number." },
        { status: 400 }
      );
    }

    const order = await findOrderForTracking(orderNumber, phone);
    if (!order) {
      return NextResponse.json(
        { error: "No matching order found for that Order ID and phone." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      orderNumber: order.orderNumber,
      customerName: order.customerName,
      city: order.city,
      state: order.state,
      paymentMethod: order.paymentMethod,
      paymentStatus: order.paymentStatus,
      orderStatus: order.orderStatus,
      totalInr: order.totalInr,
      courierName: order.courierName,
      awbCode: order.awbCode,
      createdAt: order.createdAt,
      items: order.items,
    });
  } catch {
    return NextResponse.json(
      { error: "Unable to look up order." },
      { status: 500 }
    );
  }
}
