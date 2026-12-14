import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const small = await prisma.product.upsert({
    where: { slug: "small-parallettes" },
    update: {
      name: "Small Parallettes (14 cm)",
      tagline: "Compact travel pair for handstands & L-sits",
      description:
        "Solid teak wood bases paired with lathe-turned natural beech handles. Hand-sanded for chalk-free palm traction and fitted with high-grip rubber feet.",
      woodBase: "Teak wood",
      woodHandle: "Beech wood",
      finish: "Natural wood",
      loadLimitKg: 100,
      dispatchDaysMin: 15,
      dispatchDaysMax: 18,
      images: [
        "/images/small-parallettes.jpeg",
        "/images/joinery-mortise.jpeg",
        "/images/hero-workshop.jpeg",
      ],
      isActive: true,
    },
    create: {
      slug: "small-parallettes",
      name: "Small Parallettes (14 cm)",
      tagline: "Compact travel pair for handstands & L-sits",
      description:
        "Solid teak wood bases paired with lathe-turned natural beech handles. Hand-sanded for chalk-free palm traction and fitted with high-grip rubber feet.",
      woodBase: "Teak wood",
      woodHandle: "Beech wood",
      finish: "Natural wood",
      loadLimitKg: 100,
      dispatchDaysMin: 15,
      dispatchDaysMax: 18,
      images: [
        "/images/small-parallettes.jpeg",
        "/images/joinery-mortise.jpeg",
        "/images/hero-workshop.jpeg",
      ],
      isActive: true,
    },
  });

  await prisma.productVariant.upsert({
    where: { sku: "YC-PAR-SML-NAT" },
    update: {
      productId: small.id,
      label: "Small • 14 cm (Natural Wood)",
      lengthCm: 14,
      widthCm: 12,
      heightCm: 10,
      gripDiameterCm: 3.0,
      priceInr: 649,
      stockQty: 5,
      isMadeToOrder: true,
    },
    create: {
      productId: small.id,
      sku: "YC-PAR-SML-NAT",
      label: "Small • 14 cm (Natural Wood)",
      lengthCm: 14,
      widthCm: 12,
      heightCm: 10,
      gripDiameterCm: 3.0,
      priceInr: 649,
      stockQty: 5,
      isMadeToOrder: true,
    },
  });

  const medium = await prisma.product.upsert({
    where: { slug: "medium-parallettes" },
    update: {
      name: "Medium Parallettes (50 cm)",
      tagline: "Full-length rig for planches, push-ups & deep dips",
      description:
        "Extended 50 cm natural beech bar anchored into solid teak bases. Built for neutral wrist alignment, dynamic transfers, and 100 kg tested stability.",
      woodBase: "Teak wood",
      woodHandle: "Beech wood",
      finish: "Natural wood",
      loadLimitKg: 100,
      dispatchDaysMin: 15,
      dispatchDaysMax: 18,
      images: [
        "/images/medium-pair-sand.jpeg",
        "/images/medium-parallettes.jpg",
        "/images/joinery-mortise.jpeg",
      ],
      isActive: true,
    },
    create: {
      slug: "medium-parallettes",
      name: "Medium Parallettes (50 cm)",
      tagline: "Full-length rig for planches, push-ups & deep dips",
      description:
        "Extended 50 cm natural beech bar anchored into solid teak bases. Built for neutral wrist alignment, dynamic transfers, and 100 kg tested stability.",
      woodBase: "Teak wood",
      woodHandle: "Beech wood",
      finish: "Natural wood",
      loadLimitKg: 100,
      dispatchDaysMin: 15,
      dispatchDaysMax: 18,
      images: [
        "/images/medium-pair-sand.jpeg",
        "/images/medium-parallettes.jpg",
        "/images/joinery-mortise.jpeg",
      ],
      isActive: true,
    },
  });

  await prisma.productVariant.upsert({
    where: { sku: "YC-PAR-MED-NAT" },
    update: {
      productId: medium.id,
      label: "Medium • 50 cm (Natural Wood)",
      lengthCm: 50,
      widthCm: 13.7,
      heightCm: 10.9,
      gripDiameterCm: 3.8,
      priceInr: 1299,
      stockQty: 5,
      isMadeToOrder: true,
    },
    create: {
      productId: medium.id,
      sku: "YC-PAR-MED-NAT",
      label: "Medium • 50 cm (Natural Wood)",
      lengthCm: 50,
      widthCm: 13.7,
      heightCm: 10.9,
      gripDiameterCm: 3.8,
      priceInr: 1299,
      stockQty: 5,
      isMadeToOrder: true,
    },
  });

  console.log("Seeded Ycstores catalog: Small (₹649) & Medium (₹1,299)");
}

main()
  .catch((err) => {
    console.error("Seed failed:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
