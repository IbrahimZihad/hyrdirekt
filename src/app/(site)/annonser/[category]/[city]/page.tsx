import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getLang } from "@/lib/auth";
import {
  CATEGORY_MAP,
  CITIES,
  categoryName,
  categoryPlural,
  cityFromSlug,
  isCategory,
} from "@/lib/categories";
import { getDict } from "@/lib/i18n";
import { listPublicListings, toCard } from "@/lib/queries";
import { buildMetadata, breadcrumbJsonLd, KEYWORDS } from "@/lib/seo";
import { JsonLd } from "@/components/JsonLd";
import { SearchExplorer } from "@/components/SearchExplorer";

interface Params {
  category: string;
  city: string;
}

function resolveCity(slug: string): string | null {
  return cityFromSlug(slug);
}

export async function generateMetadata({
  params,
}: {
  params: Promise<Params>;
}): Promise<Metadata> {
  const { category, city } = await params;
  if (!isCategory(category)) return {};
  const cityName = resolveCity(city);
  if (!cityName) return {};
  const lang = await getLang();
  const def = CATEGORY_MAP[category];
  const plural = categoryPlural(category, lang);
  const localizedCity =
    CITIES.find((c) => c.sv === cityName)?.[lang === "sv" ? "sv" : "en"] || cityName;

  return buildMetadata({
    lang,
    title:
      lang === "sv"
        ? `${plural} att hyra i ${localizedCity} | HyrDirekt.se`
        : `${plural} for rent in ${localizedCity} | HyrDirekt.se`,
    description:
      lang === "sv"
        ? `${def.svPlural} att hyra i ${localizedCity}. Se lediga annonser med hyra, yta och inflytt – kontakta hyresvärden direkt utan mellanhänder.`
        : `${def.enPlural} for rent in ${localizedCity}. See available listings with rent, size and move-in date – contact the landlord directly with no middlemen.`,
    path: `/annonser/${category}/${city}`,
    keywords: [...KEYWORDS.category(def.svSingularLower, lang), ...KEYWORDS.city(localizedCity)],
  });
}

export default async function CategoryCityPage({ params }: { params: Promise<Params> }) {
  const { category, city } = await params;
  if (!isCategory(category)) notFound();
  const cityName = resolveCity(city);
  if (!cityName) notFound();

  const lang = await getLang();
  const dict = getDict(lang);
  const def = CATEGORY_MAP[category];
  const localizedCity =
    CITIES.find((c) => c.sv === cityName)?.[lang === "sv" ? "sv" : "en"] || cityName;
  const listings = listPublicListings({ category, city: cityName, limit: 200 }).map(toCard);
  const plural = categoryPlural(category, lang);

  return (
    <>
      <JsonLd
        data={breadcrumbJsonLd([
          { name: dict.listing.breadcrumbHome, path: "/" },
          { name: dict.nav.all, path: "/annonser" },
          { name: categoryName(category, lang), path: `/annonser/${category}` },
          {
            name: localizedCity,
            path: `/annonser/${category}/${city}`,
          },
        ])}
      />
      <SearchExplorer
        lang={lang}
        listings={listings}
        lockedCategory={category}
        lockedCity={cityName}
        heading={
          lang === "sv"
            ? `${plural} att hyra i ${localizedCity}`
            : `${plural} for rent in ${localizedCity}`
        }
        intro={
          lang === "sv"
            ? `${listings.length} ${dict.search.results} – ${def.svPlural.toLowerCase()} i ${localizedCity} direkt från hyresvärdar.`
            : `${listings.length} ${dict.search.results} – ${def.enPlural.toLowerCase()} in ${localizedCity} directly from landlords.`
        }
      />
    </>
  );
}
