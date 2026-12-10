import type { Metadata } from "next";
import type { Lang, Listing, SiteSettings } from "@/types";
import { getSettings, getListingBySlug, listPublicListings } from "./queries";
import { categoryName } from "./categories";
import { formatDate, formatNumber } from "./format";

export function siteBase(settings?: SiteSettings): string {
  const s = settings ?? getSettings();
  return (process.env.NEXT_PUBLIC_SITE_URL || s.siteUrl || "https://hyrdirekt.se").replace(/\/$/, "");
}

export function absoluteUrl(path: string, settings?: SiteSettings): string {
  const base = siteBase(settings);
  if (!path || path === "/") return base;
  if (/^https?:\/\//.test(path)) return path;
  return `${base}${path.startsWith("/") ? "" : "/"}${path}`;
}

function languageAlternates(path: string): Record<string, string> {
  const clean = path.split("?")[0] || "/";
  const en = `${clean}${clean.includes("?") ? "&" : "?"}lang=en`;
  return {
    "sv-SE": clean,
    sv: clean,
    en,
    "x-default": clean,
  };
}

export interface MetaInput {
  lang: Lang;
  title: string;
  description: string;
  path: string;
  keywords?: string[];
  image?: string | null;
  imageAlt?: string;
  noindex?: boolean;
  type?: "website" | "article";
  publishedTime?: string;
}

export function buildMetadata(input: MetaInput): Metadata {
  const settings = getSettings();
  const url = absoluteUrl(input.path, settings);
  const image = absoluteUrl(input.image || settings.defaultOgImage, settings);
  const ogLocale = input.lang === "sv" ? "sv_SE" : "en_US";
  const alternateLocale = input.lang === "sv" ? "en_US" : "sv_SE";
  const imageAlt = input.imageAlt || input.title;

  return {
    metadataBase: new URL(siteBase(settings)),
    title: input.title,
    description: input.description,
    keywords: input.keywords,
    alternates: {
      canonical: url,
      languages: languageAlternates(input.path),
    },
    robots: input.noindex
      ? { index: false, follow: false, nocache: true }
      : { index: true, follow: true },
    openGraph: {
      title: input.title,
      description: input.description,
      url,
      siteName: settings.businessName,
      locale: ogLocale,
      alternateLocale: [alternateLocale],
      type: input.type ?? "website",
      images: [{ url: image, width: 1200, height: 630, alt: imageAlt }],
      ...(input.publishedTime ? { publishedTime: input.publishedTime } : {}),
    },
    twitter: {
      card: "summary_large_image",
      title: input.title,
      description: input.description,
      images: [{ url: image, alt: imageAlt }],
    },
    other: {
      "geo.region": "SE",
      "geo.placename": settings.city,
    },
  };
}

export const KEYWORDS = {
  home: [
    "hyra lägenhet",
    "hyra lokal",
    "lediga butikslokaler",
    "hyra kontor",
    "hyra rum",
    "uthyres",
    "direkt från hyresvärd",
    "Sverige",
    "rent apartment Sweden",
    "commercial space Sweden",
  ],
  listings: [
    "hyra bostad",
    "hyra lokal",
    "lediga lägenheter",
    "lediga lokaler",
    "andrahand",
    "blockhyra",
    "uthyres Stockholm",
    "uthyres Göteborg",
    "uthyres Malmö",
    "uthyres Uppsala",
  ],
  category: (category: string, lang: Lang) => [
    `hyra ${category}`,
    `lediga ${category}`,
    category === "butikslokal" ? "butikslokal uthyres" : "",
    category === "kontor" ? "kontorslokal uthyres" : "",
    category === "lager" ? "lagerlokal uthyres" : "",
    category === "restaurang" ? "restauranglokal uthyres" : "",
    "direkt från hyresvärd",
    "Sverige",
    lang === "en" ? `rent ${category} Sweden` : "",
  ].filter(Boolean),
  city: (city: string) => [
    `hyra bostad ${city}`,
    `hyra lägenhet ${city}`,
    `hyra lokal ${city}`,
    `lediga lägenheter ${city}`,
    `uthyres ${city}`,
    "direkt från hyresvärd",
  ],
  listing: (listing: Listing) => [
    listing.title,
    `hyra ${categoryName(listing.category, "sv")} ${listing.city}`,
    `uthyres ${listing.city}`,
    `${formatNumber(listing.rent)} kr/mån`,
    `${listing.size} kvm`,
    "direkt från hyresvärd",
  ],
};

export function listingTitle(listing: Listing, lang: Lang): string {
  if (lang === "en") {
    return `${listing.title} in ${listing.city} – ${formatNumber(listing.rent)} SEK/month (${listing.size} m²) | HyrDirekt.se`;
  }
  return `${listing.title} i ${listing.city} – ${formatNumber(listing.rent)} kr/mån (${listing.size} kvm) | HyrDirekt.se`;
}

export function listingDescription(listing: Listing, lang: Lang): string {
  if (lang === "en") {
    return `${categoryName(listing.category, "en")} for rent in ${listing.district ? `${listing.district}, ` : ""}${listing.city}. ${formatNumber(
      listing.rent,
    )} SEK/month, ${listing.size} m²${listing.rooms ? `, ${listing.rooms} rooms` : ""}. Contact the landlord directly on HyrDirekt.se – no fees, no middlemen.`;
  }
  return `${categoryName(listing.category, "sv")} att hyra i ${listing.district ? `${listing.district}, ` : ""}${listing.city}. ${formatNumber(
    listing.rent,
  )} kr/mån, ${listing.size} kvm${listing.rooms ? `, ${listing.rooms} rum` : ""}. Kontakta hyresvärden direkt på HyrDirekt.se – utan avgifter och mellanhänder.`;
}

export function organizationJsonLd(settings: SiteSettings) {
  const base = siteBase(settings);
  return {
    "@context": "https://schema.org",
    "@type": ["Organization", "RealEstateAgent"],
    "@id": `${base}/#organization`,
    name: settings.businessName,
    url: base,
    logo: absoluteUrl("/logo.svg", settings),
    image: absoluteUrl(settings.defaultOgImage, settings),
    telephone: settings.supportPhone,
    email: settings.supportEmail,
    vatID: settings.orgNumber,
    address: {
      "@type": "PostalAddress",
      streetAddress: settings.streetAddress,
      postalCode: settings.postalCode,
      addressLocality: settings.city,
      addressRegion: settings.region,
      addressCountry: settings.country || "SE",
    },
    areaServed: { "@type": "Country", name: "Sverige" },
    sameAs: [] as string[],
  };
}

export function websiteJsonLd(settings: SiteSettings) {
  const base = siteBase(settings);
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${base}/#website`,
    url: base,
    name: settings.businessName,
    description: settings.defaultDescription,
    inLanguage: ["sv-SE", "en"],
    publisher: { "@id": `${base}/#organization` },
    potentialAction: {
      "@type": "SearchAction",
      target: {
        "@type": "EntryPoint",
        urlTemplate: `${base}/annonser?q={search_term_string}`,
      },
      "query-input": "required name=search_term_string",
    },
  };
}

export function breadcrumbJsonLd(items: { name: string; path: string }[], settings?: SiteSettings) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: absoluteUrl(item.path, settings),
    })),
  };
}

export function listingJsonLd(listing: Listing, lang: Lang, settings: SiteSettings) {
  const base = siteBase(settings);
  const url = `${base}/annons/${listing.slug}`;
  const isResidential = ["lagenhet", "rum", "villa-radhus"].includes(listing.category);
  const type = isResidential ? ["RealEstateListing", "Accommodation"] : ["RealEstateListing", "Place"];
  return {
    "@context": "https://schema.org",
    "@type": type,
    "@id": `${url}#listing`,
    name: listing.title,
    description: listing.description.slice(0, 1200),
    url,
    image: listing.images.map((img) => absoluteUrl(img.url, settings)),
    datePosted: formatDate(listing.publishedAt || listing.createdAt),
    dateModified: formatDate(listing.updatedAt),
    inLanguage: lang === "sv" ? "sv-SE" : "en",
    numberOfRooms: listing.rooms ?? undefined,
    floorSize: {
      "@type": "QuantitativeValue",
      value: listing.size,
      unitCode: "MTK",
    },
    address: {
      "@type": "PostalAddress",
      streetAddress: listing.address,
      addressLocality: listing.city,
      addressRegion: listing.region,
      postalCode: listing.postalCode,
      addressCountry: "SE",
    },
    geo: {
      "@type": "GeoCoordinates",
      latitude: 59.334591,
      longitude: 18.06324,
    },
    offers: {
      "@type": "Offer",
      price: listing.rent,
      priceCurrency: "SEK",
      availability:
        listing.status === "RENTED"
          ? "https://schema.org/SoldOut"
          : "https://schema.org/InStock",
      url,
      priceSpecification: {
        "@type": "UnitPriceSpecification",
        price: listing.rent,
        priceCurrency: "SEK",
        unitCode: "MON",
        referenceQuantity: { "@type": "QuantitativeValue", value: 1, unitCode: "MON" },
      },
      seller: {
        "@type": "RealEstateAgent",
        name: settings.businessName,
        url: base,
      },
    },
    brand: {
      "@type": "Brand",
      name: settings.businessName,
    },
    provider: {
      "@type": "Organization",
      name: settings.businessName,
      url: base,
    },
  };
}

export function sitemapEntries() {
  const settings = getSettings();
  const base = siteBase(settings);
  const now = new Date();
  const listings = listPublicListings({ limit: 200 });
  const categoryPaths = ["lagenhet", "rum", "villa-radhus", "butikslokal", "kontor", "lager", "restaurang"];
  const cities = ["stockholm", "goteborg", "malmo", "uppsala"];

  const entries: {
    url: string;
    lastModified: Date;
    changeFrequency: "daily" | "weekly" | "monthly";
    priority: number;
  }[] = [
    { url: base, lastModified: now, changeFrequency: "daily", priority: 1 },
    { url: `${base}/annonser`, lastModified: now, changeFrequency: "daily", priority: 0.9 },
    { url: `${base}/om-oss`, lastModified: now, changeFrequency: "monthly", priority: 0.4 },
    { url: `${base}/kontakt`, lastModified: now, changeFrequency: "monthly", priority: 0.5 },
    { url: `${base}/integritetspolicy`, lastModified: now, changeFrequency: "yearly", priority: 0.2 },
    { url: `${base}/anvandarvillkor`, lastModified: now, changeFrequency: "yearly", priority: 0.2 },
  ];

  for (const category of categoryPaths) {
    entries.push({
      url: `${base}/annonser/${category}`,
      lastModified: now,
      changeFrequency: "daily",
      priority: 0.8,
    });
    for (const city of cities) {
      entries.push({
        url: `${base}/annonser/${category}/${city}`,
        lastModified: now,
        changeFrequency: "weekly",
        priority: 0.7,
      });
    }
  }

  for (const listing of listings) {
    entries.push({
      url: `${base}/annons/${listing.slug}`,
      lastModified: new Date(listing.updatedAt || listing.createdAt),
      changeFrequency: "weekly",
      priority: 0.8,
    });
  }

  return entries;
}

export function listingOgImage(listing: Listing): string {
  return listing.images[0]?.url || getSettings().defaultOgImage;
}

export function getListingForMetadata(slug: string): Listing | null {
  return getListingBySlug(slug);
}
