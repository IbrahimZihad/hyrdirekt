import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getLang } from "@/lib/auth";
import {
  CATEGORY_MAP,
  categoryName,
  categoryPlural,
  isCategory,
} from "@/lib/categories";
import { getDict } from "@/lib/i18n";
import { listPublicListings, toCard } from "@/lib/queries";
import { buildMetadata, breadcrumbJsonLd, KEYWORDS } from "@/lib/seo";
import { JsonLd } from "@/components/JsonLd";
import { SearchExplorer } from "@/components/SearchExplorer";

interface Params {
  category: string;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<Params>;
}): Promise<Metadata> {
  const { category } = await params;
  if (!isCategory(category)) return {};
  const lang = await getLang();
  const def = CATEGORY_MAP[category];
  const plural = categoryPlural(category, lang);

  return buildMetadata({
    lang,
    title:
      lang === "sv"
        ? `${plural} att hyra i Sverige | HyrDirekt.se`
        : `${plural} for rent in Sweden | HyrDirekt.se`,
    description:
      lang === "sv"
        ? `Hitta ${def.svPlural.toLowerCase()} att hyra direkt från hyresvärden. Jämför hyra, yta och läge i Stockholm, Göteborg, Malmö och Uppsala.`
        : `Find ${def.enPlural.toLowerCase()} for rent directly from the landlord. Compare rent, size and location in Stockholm, Gothenburg, Malmö and Uppsala.`,
    path: `/annonser/${category}`,
    keywords: KEYWORDS.category(def.svSingularLower, lang),
  });
}

export default async function CategoryPage({ params }: { params: Promise<Params> }) {
  const { category } = await params;
  if (!isCategory(category)) notFound();

  const lang = await getLang();
  const dict = getDict(lang);
  const def = CATEGORY_MAP[category];
  const listings = listPublicListings({ category, limit: 200 }).map(toCard);
  const plural = categoryPlural(category, lang);

  return (
    <>
      <JsonLd
        data={breadcrumbJsonLd([
          { name: dict.listing.breadcrumbHome, path: "/" },
          { name: dict.nav.all, path: "/annonser" },
          { name: categoryName(category, lang), path: `/annonser/${category}` },
        ])}
      />
      <SearchExplorer
        lang={lang}
        listings={listings}
        lockedCategory={category}
        heading={
          lang === "sv" ? `${plural} att hyra` : `${plural} for rent`
        }
        intro={
          lang === "sv"
            ? `${listings.length} ${dict.search.results} – ${def.svPlural.toLowerCase()} direkt från hyresvärdar i hela Sverige. Kontakta hyresvärden utan mellanhänder.`
            : `${listings.length} ${dict.search.results} – ${def.enPlural.toLowerCase()} directly from landlords across Sweden. Contact the landlord without middlemen.`
        }
      />
    </>
  );
}
