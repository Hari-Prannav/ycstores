import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProductDetailView } from "@/components/ProductDetailView";
import { BRAND, getCatalogProducts } from "@/lib/catalog";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const products = await getCatalogProducts();
  const product = products.find((p) => p.slug === slug);
  if (!product) {
    return { title: "Product Not Found" };
  }
  const v = product.variants[0];
  return {
    title: `${product.name} — ₹${v.priceInr.toLocaleString("en-IN")}`,
    description: `${product.tagline}. ${v.lengthCm} × ${v.widthCm} × ${v.heightCm} cm, Ø ${v.gripDiameterCm} cm ${product.woodHandle} handle, ${product.woodBase} base, ${product.loadLimitKg} kg tested.`,
  };
}

export default async function ProductPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const products = await getCatalogProducts();
  const product = products.find((p) => p.slug === slug);

  if (!product) {
    notFound();
  }

  const v = product.variants[0];
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.description,
    brand: {
      "@type": "Brand",
      name: BRAND.displayName,
    },
    offers: {
      "@type": "Offer",
      priceCurrency: "INR",
      price: v.priceInr,
      availability: "https://schema.org/InStock",
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <ProductDetailView products={products} initialSlug={product.slug} />
    </>
  );
}
