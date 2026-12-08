import type { Metadata } from "next";
import { Inter, Space_Grotesk } from "next/font/google";
import { AdsTracking } from "@/components/AdsTracking";
import "./globals.css";

const siteUrl = process.env.PUBLIC_SITE_URL ?? process.env.NEXT_PUBLIC_SITE_URL;
const metadataBase = siteUrl ? new URL(siteUrl) : undefined;

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});
const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-space-grotesk",
  display: "swap",
});
export const metadata: Metadata = {
  metadataBase,
  title: "Shree Krishna Steel Railing | Strong, clean railings for your home",
  description:
    "Local steel railing, staircase, gate, and grill work from Shree Krishna Steel Railing.",
  openGraph: {
    title: "Shree Krishna Steel Railing",
    description: "Strong, clean steel railings for your home.",
    type: "website",
    url: siteUrl,
  },
  alternates: siteUrl ? { canonical: siteUrl } : undefined,
};
export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className={`${inter.variable} ${spaceGrotesk.variable}`}>
        {children}
        <AdsTracking />
      </body>
    </html>
  );
}
