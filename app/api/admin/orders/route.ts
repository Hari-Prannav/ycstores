import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";
import {
  ADMIN_COOKIE_NAME,
  getAdminCookieValue,
  isAdminAuthenticated,
  verifyAdminCredentials,
} from "@/lib/admin-auth";
import { sendOrderEmail } from "@/lib/email";
import {
  listAllOrders,
  updateOrderStatusAndAwb,
  verifyManualUpiOrder,
  type OrderStatusType,
} from "@/lib/orders-store";

export async function POST(request: Request) {
  const body = (await request.json()) as {
    username?: string;
    password?: string;
    passcode?: string;
    action?: string;
  };

  if (body.action === "logout") {
    const res = NextResponse.json({ ok: true });
    res.cookies.delete(ADMIN_COOKIE_NAME);
    return res;
  }

  const username = body.username ?? "yogcali";
  const password = body.password ?? body.passcode ?? "";

  if (!verifyAdminCredentials(username, password)) {
    return NextResponse.json(
      { error: "Invalid username or password." },
      { status: 401 }
    );
  }

  const cookieVal = getAdminCookieValue();
  if (!cookieVal) {
    return NextResponse.json(
      { error: "ADMIN_SECRET is not configured on the server." },
      { status: 500 }
    );
  }

  const isHttps =
    request.url.startsWith("https://") ||
    request.headers.get("x-forwarded-proto") === "https";

  const res = NextResponse.json({ ok: true });
  res.cookies.set(ADMIN_COOKIE_NAME, cookieVal, {
    httpOnly: true,
    sameSite: "lax",
    secure: isHttps,
    path: "/",
    maxAge: 60 * 60 * 12,
  });
  return res;
}

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const orders = await listAllOrders();
  return NextResponse.json(
    { orders },
    { headers: { "Cache-Control": "no-store" } }
  );
}

export async function PATCH(request: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = (await request.json()) as {
    action?: "VERIFY_UPI" | "UPDATE_STATUS";
    orderNumber?: string;
    orderStatus?: OrderStatusType;
    awbCode?: string;
    courierName?: string;
  };

  if (!body.orderNumber) {
    return NextResponse.json(
      { error: "orderNumber is required." },
      { status: 400 }
    );
  }

  if (body.action === "VERIFY_UPI") {
    const verified = await verifyManualUpiOrder(body.orderNumber);
    if (!verified) {
      return NextResponse.json({ error: "Order not found." }, { status: 404 });
    }
    await sendOrderEmail(verified);
    return NextResponse.json({ order: verified });
  }

  if (!body.orderStatus) {
    return NextResponse.json(
      { error: "orderStatus is required." },
      { status: 400 }
    );
  }

  const updated = await updateOrderStatusAndAwb({
    orderNumber: body.orderNumber,
    orderStatus: body.orderStatus,
    awbCode: body.awbCode,
    courierName: body.courierName,
  });

  if (!updated) {
    return NextResponse.json({ error: "Order not found." }, { status: 404 });
  }

  return NextResponse.json({ order: updated });
}
