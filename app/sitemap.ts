import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://ycstores.in";
  return [
    { url: baseUrl, changeFrequency: "weekly", priority: 1 },
    { url: `${baseUrl}/specs`, changeFrequency: "monthly", priority: 0.8 },
    {
      url: `${baseUrl}/products/small-parallettes`,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${baseUrl}/products/medium-parallettes`,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    { url: `${baseUrl}/track`, changeFrequency: "monthly", priority: 0.5 },
  ];
}
