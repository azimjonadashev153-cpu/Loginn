import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://navigator.ai"),
  title: { default: "Navigator AI — Intelligent Navigation", template: "%s · Navigator AI" },
  description: "Navigate smarter with AI-powered routes, live traffic, weather, nearby places, prayer times, currency, and emergency tools.",
  applicationName: "Navigator AI",
  keywords: ["AI navigation", "live map", "Tashkent map", "route planner", "nearby places", "traffic", "weather"],
  authors: [{ name: "Navigator AI" }],
  creator: "Navigator AI",
  category: "navigation",
  manifest: "/manifest.webmanifest",
  alternates: { canonical: "/", languages: { en: "/?lang=en", uz: "/?lang=uz", ru: "/?lang=ru" } },
  openGraph: {
    type: "website",
    locale: "en_US",
    alternateLocale: ["uz_UZ", "ru_RU"],
    title: "Navigator AI — Navigate Beyond",
    description: "One intelligent command center for every journey.",
    siteName: "Navigator AI",
  },
  twitter: { card: "summary_large_image", title: "Navigator AI", description: "Navigate smarter with real-time intelligence." },
  icons: { icon: "/icon.svg", apple: "/icon.svg" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#061016" },
    { media: "(prefers-color-scheme: light)", color: "#eef5f7" },
  ],
  colorScheme: "dark light",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>{children}</body>
    </html>
  );
}
