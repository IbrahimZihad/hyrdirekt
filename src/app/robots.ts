import type { MetadataRoute } from "next";
import { getSettings } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default function robots(): MetadataRoute.Robots {
  const settings = getSettings();
  const base = (process.env.NEXT_PUBLIC_SITE_URL || settings.siteUrl || "https://hyrdirekt.se").replace(
    /\/$/,
    "",
  );

  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: [
          "/admin",
          "/admin/",
          "/api/",
          "/mina-annonser",
          "/skapa-annons",
          "/logga-in",
          "/registrera",
          "/glomt-losenord",
          "/aterstall-losenord",
        ],
      },
      {
        userAgent: "GPTBot",
        disallow: ["/"],
      },
      {
        userAgent: "CCBot",
        disallow: ["/"],
      },
      {
        userAgent: "AhrefsBot",
        crawlDelay: 10,
      },
      {
        userAgent: "SemrushBot",
        crawlDelay: 10,
      },
    ],
    sitemap: `${base}/sitemap.xml`,
    host: base,
  };
}
