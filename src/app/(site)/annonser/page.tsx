import type { Metadata } from "next";
import { getLang } from "@/lib/auth";
import { buildMetadata, breadcrumbJsonLd, KEYWORDS } from "@/lib/seo";
import { listPublicListings, toCard } from "@/lib/queries";
import { getDict } from "@/lib/i18n";
import { JsonLd } from "@/components/JsonLd";
import { SearchExplorer } from "@/components/SearchExplorer";

export async function generateMetadata(): Promise<Metadata> {
  const lang = await getLang();
  const dict = getDict(lang);
  return buildMetadata({
    lang,
    title:
      lang === "sv"
        ? "Alla annonser – bostäder & lokaler att hyra | HyrDirekt.se"
        : "All listings – homes & commercial spaces for rent | HyrDirekt.se",
    description:
      lang === "sv"
        ? "Bläddra bland alla lediga lägenheter, rum, villor, butikslokaler, kontor, lager och restauranglokaler i Sverige. Filtrera på stad, hyra, yta och bekvämligheter."
        : "Browse all available apartments, rooms, houses, retail spaces, offices, warehouses and restaurants in Sweden. Filter by city, rent, size and amenities.",
    path: "/annonser",
    keywords: KEYWORDS.listings,
  });
}

export default async function ListingsPage() {
  const lang = await getLang();
  const dict = getDict(lang);
  const listings = listPublicListings({ limit: 200 }).map(toCard);

  return (
    <>
      <JsonLd
        data={breadcrumbJsonLd([
          { name: dict.listing.breadcrumbHome, path: "/" },
          { name: dict.nav.all, path: "/annonser" },
        ])}
      />
      <SearchExplorer
        lang={lang}
        listings={listings}
        heading={dict.search.title}
        intro={
          lang === "sv"
            ? "Alla aktiva annonser direkt från hyresvärdar i hela Sverige. Inga mellanhänder, inga avgifter för hyresgästen."
            : "All active listings directly from landlords across Sweden. No middlemen, no fees for tenants."
        }
      />
    </>
  );
}
