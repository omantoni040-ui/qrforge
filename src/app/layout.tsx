import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "QRForge \u2014 Free QR Code Generator",
  description:
    "Generate custom QR codes with colors, frames, and multiple types. No signup, no backend \u2014 your QR codes stay in your browser.",
  keywords: ["qr code", "generator", "free", "custom qr", "wifi qr", "vcard"],
  openGraph: {
    title: "QRForge \u2014 Free QR Code Generator",
    description:
      "Generate custom QR codes with colors, frames, and multiple types. No signup, no backend.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
