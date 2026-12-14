import "@fontsource-variable/newsreader";
import "@fontsource-variable/plus-jakarta-sans";
import type { Metadata } from "next";
import "./globals.css";
import { CartProvider } from "@/components/CartProvider";
import { CartDrawer } from "@/components/CartDrawer";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { WhatsAppFab } from "@/components/WhatsAppFab";

export const metadata: Metadata = {
  title: {
    default: "YCSTORES | Handcrafted Wooden Parallettes",
    template: "%s | YCSTORES",
  },
  description:
    "Handcrafted solid teak bases and natural beech handles tested to 100 kg. Built for calisthenics, handstands, and home strength training.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="light">
      <body className="bg-surface text-on-surface font-body-md text-body-md antialiased min-h-screen relative flex flex-col selection:bg-primary-fixed selection:text-on-primary-fixed">
        <CartProvider>
          <Header />
          <CartDrawer />
          <main className="flex flex-col relative w-full pt-16 print:pt-0 flex-1 bg-surface print:bg-white">
            {children}
          </main>
          <Footer />
          <WhatsAppFab />
        </CartProvider>
      </body>
    </html>
  );
}
