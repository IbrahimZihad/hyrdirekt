import type { Metadata, Viewport } from "next";
import { cookies } from "next/headers";
import { normalizeLang } from "@/lib/i18n";
import { getSettings } from "@/lib/queries";
import "./globals.css";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#0F4C5C",
};

export async function generateMetadata(): Promise<Metadata> {
  const settings = getSettings();
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || settings.siteUrl;
  return {
    metadataBase: new URL(siteUrl),
    title: {
      default: settings.defaultTitle,
      template: "%s | HyrDirekt.se",
    },
    description: settings.defaultDescription,
    applicationName: "HyrDirekt.se",
    authors: [{ name: settings.businessName, url: siteUrl }],
    creator: settings.businessName,
    publisher: settings.businessName,
    category: "real estate",
    icons: {
      icon: "/logo.svg",
      shortcut: "/logo.svg",
      apple: "/logo.svg",
    },
    formatDetection: {
      telephone: true,
      address: true,
      email: true,
    },
    other: {
      "geo.region": "SE",
      "geo.placename": settings.city,
    },
  };
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const store = await cookies();
  const lang = normalizeLang(store.get("lang")?.value);

  return (
    <html lang={lang} suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Instrument+Sans:ital,wght@0,400..700;1,400..700&family=Plus+Jakarta+Sans:wght@400..800&family=Spline+Sans+Mono:wght@400..600&display=swap"
          rel="stylesheet"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@20..48,100..700,0..1,-50..200&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="bg-surface text-on-surface antialiased">{children}</body>
    </html>
  );
}
