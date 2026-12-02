import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "SteelRail Partner Platform",
  description: "Secure foundation for SteelRail partner operations.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
