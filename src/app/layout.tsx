import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "Lumina Supply | Curated Technology & Everyday Essentials",
    template: "%s | Lumina Supply",
  },
  description:
    "Precision-engineered audio, ambient smart home hardware, and CNC-machined everyday carry essentials for modern living spaces.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased bg-slate-50 text-slate-900">
        {children}
      </body>
    </html>
  );
}