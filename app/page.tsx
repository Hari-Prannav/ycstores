import Image from "next/image";
import Link from "next/link";
import { AddToCartButton } from "@/components/AddToCartButton";
import {
  BRAND,
  buildGmailUrl,
  buildWhatsAppUrl,
  getCatalogProducts,
} from "@/lib/catalog";

export default async function HomePage() {
  const products = await getCatalogProducts();

  return (
    <div className="flex flex-col w-full">
      {/* Announcement Top Ticker */}
      <div className="w-full bg-secondary-container text-on-secondary-container px-4 py-2.5 flex items-center justify-center">
        <div className="flex items-center gap-2 text-center">
          <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse shrink-0" />
          <p className="font-label-sm text-label-sm uppercase tracking-wider font-semibold">
            HANDCRAFTED IN TEAK &amp; BEECH • DISPATCH 15–18 DAYS • PAN-INDIA DELIVERY
          </p>
        </div>
      </div>

      {/* Hero Section */}
      <section className="relative w-full overflow-hidden bg-inverse-surface text-inverse-on-surface">
        <div className="relative w-full min-h-[520px] md:min-h-[580px] flex flex-col justify-end">
          <Image
            src="/images/hero-sunset.jpeg"
            alt="Warm sunset over ocean waves inspiring grounded calisthenics strength"
            fill
            priority
            sizes="100vw"
            className="object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-inverse-surface via-inverse-surface/75 to-inverse-surface/40" />

          <div className="relative z-10 w-full max-w-[1200px] mx-auto px-5 md:px-10 pb-10 pt-16 flex flex-col gap-4">
            <div className="flex items-center gap-2">
              <span className="h-0.5 w-6 bg-primary-fixed" />
              <span className="font-label-sm text-label-sm tracking-[0.2em] uppercase text-primary-fixed font-bold">
                Artisanal Timber Apparatus
              </span>
            </div>

            <h1 className="font-display-lg-mobile md:font-display-lg text-display-lg-mobile md:text-display-lg text-surface-container-lowest font-medium tracking-tight max-w-2xl">
              DEFY GRAVITY.
              <br />
              GROUNDED STRENGTH.
            </h1>

            <p className="font-body-md md:font-body-lg text-body-md md:text-body-lg text-surface-container-high leading-relaxed max-w-md">
              Handcrafted from solid teak bases and lathe-turned beech hardwood
              for unyielding bodyweight mastery.
            </p>

            <div className="flex flex-col sm:flex-row sm:items-center gap-4 pt-2">
              <a
                href="#products-collection"
                className="w-full sm:w-auto py-3.5 px-7 rounded-xl bg-surface-container-lowest text-on-surface font-label-lg text-label-lg font-bold flex items-center justify-center gap-2 shadow-lg hover:bg-surface-bright transition-colors"
              >
                <span>EXPLORE APPARATUS</span>
                <span aria-hidden="true">↓</span>
              </a>

              <div className="flex items-center justify-center sm:justify-start gap-3">
                <span className="font-label-sm text-label-sm text-surface-dim uppercase tracking-wider">
                  {BRAND.loadLimitKg} kg Tested
                </span>
                <span className="text-surface-dim" aria-hidden="true">
                  •
                </span>
                <span className="font-label-sm text-label-sm text-surface-dim uppercase tracking-wider">
                  Natural Teak &amp; Beech
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Dark Apparatus Showcase */}
      <section
        id="products-collection"
        className="w-full bg-workshop-dark text-surface px-4 md:px-10 py-12 md:py-16"
      >
        <div className="max-w-[1200px] mx-auto flex flex-col gap-8">
          <div className="flex flex-col gap-2 text-center items-center">
            <span className="font-label-sm text-label-sm uppercase tracking-[0.18em] text-primary-fixed-dim font-bold">
              Artisanal Workshop Line
            </span>
            <h2 className="font-headline-lg-mobile md:font-headline-lg text-headline-lg-mobile md:text-headline-lg text-surface font-medium">
              Handcrafted Apparatus
            </h2>
            <p className="font-body-sm md:font-body-md text-body-sm md:text-body-md text-surface-dim max-w-md">
              Two tuned scale profiles sculpted for wrist decompression, solid
              stability, and tactile palm traction.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {products.map((product, index) => {
              const variant = product.variants[0];
              const badgeLabel =
                index === 0 ? "Compact Travel" : "Full Training Rig";
              const dimLabel = `${variant.lengthCm} × ${variant.widthCm} × ${variant.heightCm} cm`;

              return (
                <article
                  key={product.id}
                  className="flex flex-col bg-workshop-card rounded-xl shadow-md overflow-hidden border border-workshop-border"
                >
                  <div className="relative w-full aspect-[4/3] bg-surface-container overflow-hidden">
                    <Image
                      src={product.images[0] || "/images/medium-parallettes.jpg"}
                      alt={product.name}
                      fill
                      sizes="(max-width: 768px) 100vw, 50vw"
                      className="object-cover"
                    />
                    <div className="absolute top-3 left-3 bg-workshop-dark/90 backdrop-blur-sm border border-workshop-border px-2.5 py-1 rounded-full text-surface font-label-sm text-label-sm font-bold">
                      {badgeLabel}
                    </div>
                    <div className="absolute top-3 right-3 bg-primary text-on-primary px-3 py-1 rounded-full font-label-md text-label-md font-bold shadow-sm">
                      ₹{variant.priceInr.toLocaleString("en-IN")}{" "}
                      <span className="font-normal text-primary-fixed text-[11px]">
                        / pair
                      </span>
                    </div>
                  </div>

                  <div className="p-5 flex flex-col gap-3 flex-1 justify-between">
                    <div className="flex flex-col gap-3">
                      <div>
                        <h3 className="font-headline-sm text-headline-sm text-surface font-semibold">
                          {product.name}
                        </h3>
                        <p className="font-body-sm text-body-sm text-surface-dim pt-0.5">
                          {product.tagline}
                        </p>
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        <div className="flex flex-col bg-workshop-cell p-2.5 rounded-lg border border-workshop-cell-border">
                          <span className="font-label-sm text-label-sm text-workshop-label uppercase font-semibold">
                            Grip Diameter
                          </span>
                          <span className="font-label-md text-label-md text-surface font-bold">
                            Ø {variant.gripDiameterCm} cm Beech
                          </span>
                        </div>
                        <div className="flex flex-col bg-workshop-cell p-2.5 rounded-lg border border-workshop-cell-border">
                          <span className="font-label-sm text-label-sm text-workshop-label uppercase font-semibold">
                            Dimensions
                          </span>
                          <span className="font-label-md text-label-md text-surface font-bold">
                            {dimLabel}
                          </span>
                        </div>
                      </div>

                      <p className="font-body-sm text-body-sm text-secondary-fixed-dim leading-relaxed">
                        {product.description}
                      </p>
                    </div>

                    <div className="flex items-center gap-2.5 pt-2">
                      <Link
                        href={`/products/${product.slug}`}
                        className="flex-1 py-3 px-4 rounded-lg bg-primary text-on-primary hover:brightness-105 font-label-lg text-label-lg font-semibold flex items-center justify-between transition-all shadow-sm"
                      >
                        <span>View Details</span>
                        <span aria-hidden="true">→</span>
                      </Link>
                      <AddToCartButton
                        item={{
                          variantId: variant.id,
                          slug: product.slug,
                          sku: variant.sku,
                          name: product.name,
                          variantLabel: variant.label,
                          priceInr: variant.priceInr,
                          image:
                            product.images[0] ||
                            "/images/medium-parallettes.jpg",
                          dimensionsLabel: dimLabel,
                          gripDiameterCm: variant.gripDiameterCm,
                        }}
                        label="+ Bag"
                        className="py-3 px-4 rounded-lg bg-workshop-cell border border-workshop-border text-surface hover:border-primary-fixed font-label-md text-label-md font-bold transition-colors shrink-0"
                      />
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* Craftsmanship & Joinery Highlights */}
      <section className="w-full bg-editorial-warm px-4 md:px-10 py-12 md:py-16 border-b border-outline-variant/40">
        <div className="max-w-[1200px] mx-auto flex flex-col gap-8">
          <div className="flex flex-col gap-1.5 max-w-xl">
            <span className="font-label-sm text-label-sm uppercase tracking-[0.16em] text-primary font-bold">
              Material Honesty
            </span>
            <h2 className="font-headline-lg-mobile md:font-headline-lg text-headline-lg-mobile md:text-headline-lg text-on-surface font-medium">
              Why Natural Hardwood?
            </h2>
            <p className="font-body-md text-body-md text-on-surface-variant leading-relaxed">
              Unlike cold steel that turns slick with sweat or hollow plastic
              that flexes, solid timber regulates moisture and feels natural in
              your hands.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="flex flex-col bg-surface-container-lowest rounded-xl overflow-hidden shadow-sm border border-outline-variant/40">
              <div className="relative w-full h-56 bg-surface-container overflow-hidden">
                <Image
                  src="/images/medium-parallettes.jpg"
                  alt="Close-up detail of circular mortise joinery locking beech handle into teak base"
                  fill
                  sizes="(max-width: 768px) 100vw, 50vw"
                  className="object-cover"
                />
              </div>
              <div className="p-5 flex flex-col gap-2">
                <h3 className="font-headline-sm text-headline-sm text-on-surface font-semibold">
                  Circular Mortise Fit
                </h3>
                <p className="font-body-sm text-body-sm text-on-surface-variant leading-relaxed">
                  Deep recessed circular joinery locks the cylindrical beech
                  handle straight into solid teak bases—tested up to{" "}
                  {BRAND.loadLimitKg} kg with zero wobble.
                </p>
              </div>
            </div>

            <div className="flex flex-col bg-surface-container-lowest rounded-xl overflow-hidden shadow-sm border border-outline-variant/40">
              <div className="relative w-full h-56 bg-surface-container overflow-hidden">
                <Image
                  src="/images/joinery-mortise.jpeg"
                  alt="Anti-slip rubber grip pad fitted to solid teak base for floor stability"
                  fill
                  sizes="(max-width: 768px) 100vw, 50vw"
                  className="object-cover"
                />
              </div>
              <div className="p-5 flex flex-col gap-2">
                <h3 className="font-headline-sm text-headline-sm text-on-surface font-semibold">
                  Floor-Safe Grip &amp; Stability
                </h3>
                <p className="font-body-sm text-body-sm text-on-surface-variant leading-relaxed">
                  Wide beveled teak bases fitted with anti-slip rubber pads
                  protect home floors and stay planted on tile, wood, or outdoor
                  surfaces.
                </p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-4 bg-surface-container-low rounded-xl border border-outline-variant/30 flex flex-col gap-1">
              <h4 className="font-label-lg text-label-lg text-on-surface font-bold">
                Natural Sweat Absorption
              </h4>
              <p className="font-body-sm text-body-sm text-on-surface-variant leading-snug">
                Sanded beech grain breathes and absorbs palm moisture, keeping
                grip steady even without chalk.
              </p>
            </div>
            <div className="p-4 bg-surface-container-low rounded-xl border border-outline-variant/30 flex flex-col gap-1">
              <h4 className="font-label-lg text-label-lg text-on-surface font-bold">
                Wrist Joint Relief
              </h4>
              <p className="font-body-sm text-body-sm text-on-surface-variant leading-snug">
                Neutral wrist alignment reduces shear stress during push-ups,
                L-sits, planche leans, and handstands.
              </p>
            </div>
            <div className="p-4 bg-surface-container-low rounded-xl border border-outline-variant/30 flex flex-col gap-1">
              <h4 className="font-label-lg text-label-lg text-on-surface font-bold">
                Ready &amp; Made-to-Order
              </h4>
              <p className="font-body-sm text-body-sm text-on-surface-variant leading-snug">
                Available in ready stock &amp; handcrafted batches with{" "}
                {BRAND.dispatchLabel}.
              </p>
            </div>
          </div>

          <div className="flex items-center justify-between flex-wrap gap-4 pt-2">
            <p className="font-body-sm text-body-sm text-on-surface-variant">
              Want exact dimensions and timber engineering details?
            </p>
            <Link
              href="/specs"
              className="font-label-lg text-label-lg text-primary font-bold hover:underline"
            >
              Read Full Specs &amp; Craftsmanship Guide →
            </Link>
          </div>
        </div>
      </section>

      {/* Talk with the Maker Section */}
      <section
        id="contact-maker"
        className="w-full bg-editorial-sand px-4 md:px-10 py-12"
      >
        <div className="max-w-xl mx-auto flex flex-col gap-5">
          <div className="flex flex-col gap-1 text-center items-center">
            <span className="font-label-sm text-label-sm uppercase tracking-widest text-primary font-bold">
              Direct From The Woodshop
            </span>
            <h2 className="font-headline-lg-mobile md:font-headline-lg text-headline-lg-mobile md:text-headline-lg text-on-surface font-medium">
              Talk with the Maker
            </h2>
            <p className="font-body-sm text-body-sm text-on-surface-variant max-w-sm text-center">
              Questions on sizing, shipping &amp; COD rates, or bulk studio
              orders? Connect directly with {BRAND.displayName}.
            </p>
          </div>

          <div className="bg-surface-container-lowest rounded-xl p-5 shadow-sm flex flex-col gap-3 border border-outline-variant/50">
            <a
              href={buildWhatsAppUrl(
                "Hello YCSTORES, I am interested in your handcrafted wooden parallettes."
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-between p-3.5 rounded-lg bg-surface-container-low text-on-surface hover:bg-surface-container transition-colors border border-outline-variant/30"
            >
              <span className="font-label-md text-label-md font-semibold">
                WhatsApp / Phone: {BRAND.phoneE164}
              </span>
              <span className="font-label-sm text-label-sm text-primary uppercase font-bold">
                WhatsApp →
              </span>
            </a>

            <a
              href={buildGmailUrl("YCSTORES Wooden Parallettes Inquiry")}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-between p-3.5 rounded-lg bg-surface-container-low text-on-surface hover:bg-surface-container transition-colors border border-outline-variant/30"
            >
              <span className="font-label-md text-label-md font-semibold">
                Email: {BRAND.email}
              </span>
              <span className="font-label-sm text-label-sm text-primary uppercase font-bold">
                Gmail →
              </span>
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
