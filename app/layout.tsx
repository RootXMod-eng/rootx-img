import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: "RootX Img — Free Image Hosting & Instant Direct Links",
  description:
    "Upload images and get instant direct links. Free image hosting with drag & drop, paste support, auto-optimization and permanent CDN-backed URLs. No signup needed.",
  applicationName: "RootX Img",
  keywords: ["image hosting", "free image upload", "direct image link", "imgbb alternative", "rootx img"],
  icons: { icon: "/favicon.svg", shortcut: "/favicon.svg", apple: "/favicon.svg" },
  openGraph: {
    title: "RootX Img — Free Image Hosting & Instant Direct Links",
    description: "Drop an image, get a permanent direct link in seconds. Free, fast and no signup required.",
    siteName: "RootX Img",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "RootX Img — Free Image Hosting",
    description: "Drop an image, get a permanent direct link in seconds.",
  },
};

export const viewport: Viewport = {
  themeColor: "#07080d",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
