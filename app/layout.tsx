import type { Metadata, Viewport } from "next";
import "@fontsource-variable/schibsted-grotesk/wght.css";
import "./globals.css";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.SITE_URL || "https://www.elliecoburnphotos.com"),
  title: {
    default: "Ellie Coburn Photography · San Diego birth, family & wedding photographer",
    template: "%s · Ellie Coburn Photography",
  },
  description:
    "Ellie Coburn photographs births, newborns, families and weddings in San Diego, mostly in the last hour before sunset. Book a session online.",
  openGraph: {
    type: "website",
    siteName: "Ellie Coburn Photography",
    images: ["/photos/family/family-020.jpg"],
  },
  icons: { icon: "/icon.svg" },
};

export const viewport: Viewport = {
  themeColor: "#dfd8ce",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <Header />
        <main id="main">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
