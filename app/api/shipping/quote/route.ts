import { NextResponse } from "next/server";
import {
  getDeliveryQuote,
  isValidIndianPincode,
  type ShippingQuoteItemInput,
} from "@/lib/shipping";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      pincode?: string;
      items?: ShippingQuoteItemInput[];
    };

    const pincode = body.pincode?.trim() ?? "";
    if (!isValidIndianPincode(pincode)) {
      return NextResponse.json(
        { error: "Please enter a valid 6-digit Indian PIN code." },
        { status: 400 }
      );
    }

    const items =
      Array.isArray(body.items) && body.items.length > 0
        ? body.items
        : [{ sku: "YC-PAR-MED-NAT", quantity: 1 }];

    const quote = await getDeliveryQuote(pincode, items);
    return NextResponse.json(quote);
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Unable to calculate delivery rate.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
