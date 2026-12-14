import type { Metadata } from "next";
import { CheckoutClient } from "@/components/CheckoutClient";
import { getCatalogProducts } from "@/lib/catalog";

export const metadata: Metadata = {
  title: "Workshop Bag & Checkout",
  description:
    "Calculate delivery-partner shipping & COD fees and place your Ycstores wooden parallettes order.",
};

export default async function CheckoutPage() {
  const products = await getCatalogProducts();
  return <CheckoutClient products={products} />;
}
