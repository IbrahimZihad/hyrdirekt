import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getLang } from "@/lib/auth";
import {
  CATEGORY_MAP,
  amenityIcon,
  amenityLabel,
  categoryName,
  utilityLabel,
} from "@/lib/categories";
import {
  formatDate,
  formatMoveIn,
  formatNumber,
  statusLabel,
} from "@/lib/format";
import { getDict } from "@/lib/i18n";
import {
  buildMetadata,
  breadcrumbJsonLd,
  getListingForMetadata,
  listingDescription,
  listingJsonLd,
  listingTitle,
} from "@/lib/seo";
import {
  getListingBySlug,
  getRelatedListings,
  getSettings,
  incrementViews,
  toCard,
} from "@/lib/queries";
import { ContactReveal } from "@/components/ContactReveal";
import { JsonLd } from "@/components/JsonLd";
import { ListingCard } from "@/components/ListingCard";
import { ListingGallery } from "@/components/ListingGallery";
import { ReportDialog } from "@/components/ReportDialog";

interface Params {
  slug: string;
}

const LEASE_LABELS: Record<string, { sv: string; en: string }> = {
  first: { sv: "Förstahandskontrakt", en: "First-hand contract" },
  second: { sv: "Andrahandskontrakt", en: "Second-hand contract" },
  short: { sv: "Korttidskontrakt", en: "Short-term contract" },
  commercial: { sv: "Lokalhyresavtal", en: "Commercial lease" },
};

export async function generateMetadata({
  params,
}: {
  params: Promise<Params>;
}): Promise<Metadata> {
  const { slug } = await params;
  const listing = getListingForMetadata(slug);
  if (!listing) {
    return { title: "Annonsen hittades inte | HyrDirekt.se", robots: { index: false } };
  }
  const lang = await getLang();
  const noindex = listing.status !== "ACTIVE";

  return buildMetadata({
    lang,
    title: listingTitle(listing, lang),
    description: listingDescription(listing, lang),
    path: `/annons/${listing.slug}`,
    keywords: [
      listing.title,
      `${categoryName(listing.category, "sv")} ${listing.city}`,
      `hyra ${listing.city}`,
      `${formatNumber(listing.rent)} kr/mån`,
    ],
    image: listing.images[0]?.url || undefined,
    imageAlt: listing.images[0]?.alt || listing.title,
    type: "article",
    publishedTime: listing.publishedAt || listing.createdAt,
    noindex,
  });
}

export default async function ListingPage({ params }: { params: Promise<Params> }) {
  const { slug } = await params;
  const listing = getListingBySlug(slug);
  if (!listing) notFound();
  if (!["ACTIVE", "RENTED"].includes(listing.status)) notFound();

  const lang = await getLang();
  const dict = getDict(lang);
  const settings = getSettings();
  const isCommercial = CATEGORY_MAP[listing.category]?.commercial ?? false;
  const related = getRelatedListings(listing, 3).map(toCard);

  incrementViews(listing.id);

  const location = listing.district ? `${listing.district}, ${listing.city}` : listing.city;
  const lease = LEASE_LABELS[listing.leaseType] ?? {
    sv: listing.leaseType,
    en: listing.leaseType,
  };

  const facts = [
    { label: dict.listing.rent, value: `${formatNumber(listing.rent)} kr/${lang === "sv" ? "mån" : "month"}` },
    { label: dict.listing.size, value: `${listing.size} ${dict.common.sqm}` },
    ...(listing.rooms
      ? [{ label: dict.listing.rooms, value: `${listing.rooms} ${dict.common.rooms}` }]
      : []),
    ...(listing.floor ? [{ label: dict.listing.floor, value: listing.floor }] : []),
    { label: dict.listing.moveIn, value: formatMoveIn(listing.moveIn, lang) },
    { label: dict.listing.lease, value: lease[lang] },
    { label: dict.common.category, value: categoryName(listing.category, lang) },
    { label: lang === "sv" ? "Postnummer" : "Postal code", value: listing.postalCode },
  ];

  return (
    <>
      <JsonLd
        data={[
          listingJsonLd(listing, lang, settings),
          breadcrumbJsonLd([
            { name: dict.listing.breadcrumbHome, path: "/" },
            { name: dict.nav.all, path: "/annonser" },
            {
              name: categoryName(listing.category, lang),
              path: `/annonser/${listing.category}`,
            },
            { name: listing.title, path: `/annons/${listing.slug}` },
          ]),
        ]}
      />

      <div className="max-w-7xl mx-auto px-0 md:px-6 pt-0 md:pt-4 pb-24 md:pb-10">
        {/* Breadcrumb */}
        <nav
          aria-label={lang === "sv" ? "Brödsmulor" : "Breadcrumb"}
          className="hidden md:flex items-center flex-wrap gap-2 font-body text-label-md text-on-surface-variant py-3"
        >
          <Link href="/" className="hover:text-primary">
            {dict.listing.breadcrumbHome}
          </Link>
          <span aria-hidden="true">/</span>
          <Link href="/annonser" className="hover:text-primary">
            {dict.nav.all}
          </Link>
          <span aria-hidden="true">/</span>
          <Link href={`/annonser/${listing.category}`} className="hover:text-primary">
            {categoryName(listing.category, lang)}
          </Link>
          <span aria-hidden="true">/</span>
          <span className="text-on-surface truncate max-w-xs">{listing.title}</span>
        </nav>

        <ListingGallery images={listing.images} title={listing.title} lang={lang} />

        <div className="px-4 md:px-0 mt-6 grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-8 flex flex-col gap-8">
            <header className="flex flex-col gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-2.5 py-1 rounded-full bg-primary-container text-on-primary-container font-label text-label-md">
                  {categoryName(listing.category, lang)}
                </span>
                <span
                  className={`px-2.5 py-1 rounded-full font-label text-label-md ${
                    listing.status === "RENTED"
                      ? "bg-surface-container text-on-surface-variant"
                      : "bg-success-container text-on-success-container"
                  }`}
                >
                  {listing.status === "RENTED"
                    ? lang === "sv"
                      ? "Uthyrd"
                      : "Rented"
                    : lang === "sv"
                      ? "Tillgänglig"
                      : "Available"}
                </span>
                {listing.featured ? (
                  <span className="px-2.5 py-1 rounded-full bg-secondary text-on-secondary font-label text-label-sm">
                    {dict.common.featured}
                  </span>
                ) : null}
              </div>
              <h1 className="font-headline text-headline-md md:text-headline-lg text-on-surface text-balance">
                {listing.title}
              </h1>
              <p className="font-body text-body-md text-on-surface-variant flex items-center gap-1.5">
                <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                  location_on
                </span>
                {location}
                <span aria-hidden="true">•</span>
                <span className="tabular-nums">
                  {listing.views} {dict.listing.views}
                </span>
                <span aria-hidden="true">•</span>
                <span>
                  {dict.listing.posted} {formatDate(listing.publishedAt || listing.createdAt)}
                </span>
              </p>
            </header>

            <section aria-label={dict.listing.keyFacts}>
              <dl className="grid grid-cols-2 sm:grid-cols-4 gap-px bg-outline-variant border border-outline-variant rounded-md overflow-hidden">
                {facts.slice(0, 8).map((fact) => (
                  <div key={fact.label} className="bg-surface-container-lowest px-4 py-3 flex flex-col gap-0.5">
                    <dt className="font-body text-label-sm text-on-surface-variant">{fact.label}</dt>
                    <dd className="font-label text-label-lg text-on-surface tabular-nums">{fact.value}</dd>
                  </div>
                ))}
              </dl>
            </section>

            <section aria-labelledby="about-heading" className="flex flex-col gap-3">
              <h2 id="about-heading" className="font-headline text-title-lg text-on-surface">
                {isCommercial ? dict.listing.aboutCommercial : dict.listing.about}
              </h2>
              <div className="font-body text-body-lg text-on-surface-variant whitespace-pre-line leading-relaxed">
                {listing.description}
              </div>
            </section>

            {listing.amenities.length > 0 ? (
              <section aria-labelledby="amenities-heading" className="flex flex-col gap-3">
                <h2 id="amenities-heading" className="font-headline text-title-lg text-on-surface">
                  {dict.listing.included}
                </h2>
                <ul className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {listing.amenities.map((key) => (
                    <li
                      key={key}
                      className="flex items-center gap-2 px-3 py-2 rounded border border-outline-variant bg-surface-container-lowest font-body text-body-md text-on-surface"
                    >
                      <span className="material-symbols-outlined text-primary text-[18px]" aria-hidden="true">
                        {amenityIcon(key)}
                      </span>
                      {amenityLabel(key, lang)}
                    </li>
                  ))}
                </ul>
              </section>
            ) : null}

            {listing.utilities.length > 0 ? (
              <section aria-labelledby="utilities-heading" className="flex flex-col gap-3">
                <h2 id="utilities-heading" className="font-headline text-title-lg text-on-surface">
                  {dict.listing.utilities}
                </h2>
                <ul className="flex flex-wrap gap-2">
                  {listing.utilities.map((key) => (
                    <li
                      key={key}
                      className="px-3 py-1.5 rounded-full bg-primary-container text-on-primary-container font-label text-label-md"
                    >
                      {utilityLabel(key, lang)}
                    </li>
                  ))}
                </ul>
              </section>
            ) : null}

            {listing.vatNote ? (
              <section className="rounded-md border border-outline-variant bg-surface-container-low p-4 flex gap-3">
                <span className="material-symbols-outlined text-primary text-[20px] shrink-0" aria-hidden="true">
                  receipt_long
                </span>
                <div className="flex flex-col gap-1">
                  <h2 className="font-label text-label-lg text-on-surface">{dict.listing.vat}</h2>
                  <p className="font-body text-body-md text-on-surface-variant">{listing.vatNote}</p>
                </div>
              </section>
            ) : null}

            <section aria-labelledby="location-heading" className="flex flex-col gap-3">
              <h2 id="location-heading" className="font-headline text-title-lg text-on-surface">
                {dict.listing.location}
              </h2>
              <div className="relative h-56 md:h-64 rounded-md overflow-hidden border border-outline-variant bg-surface-container-low">
                <Image
                  src="/images/map-stockholm.jpg"
                  alt={`${lang === "sv" ? "Karta över" : "Map of"} ${location}`}
                  fill
                  sizes="(max-width: 1024px) 100vw, 60vw"
                  className="object-cover opacity-90"
                />
                <span className="absolute inset-0 bg-surface/10" aria-hidden="true" />
                <div className="absolute bottom-3 left-3 right-3 bg-surface-container-lowest/95 border border-outline-variant rounded p-3 flex items-center gap-2">
                  <span className="material-symbols-outlined text-primary text-[20px]" aria-hidden="true">
                    location_on
                  </span>
                  <div className="flex flex-col">
                    <span className="font-label text-label-lg text-on-surface">{listing.address}</span>
                    <span className="font-body text-label-md text-on-surface-variant">
                      {location} • {listing.postalCode}
                    </span>
                  </div>
                </div>
              </div>
              <p className="font-body text-label-sm text-on-surface-variant">
                {lang === "sv"
                  ? "Kartan visar ungefärligt läge. Exakt adress delas vid visning."
                  : "The map shows an approximate location. The exact address is shared at the viewing."}
              </p>
            </section>

            <div className="flex items-center justify-between gap-3 border-t border-outline-variant pt-4">
              <ReportDialog listingId={listing.id} lang={lang} />
              <span className="font-body text-label-sm text-on-surface-variant tabular-nums">
                {lang === "sv" ? "Annons-ID" : "Listing ID"}: {listing.id}
              </span>
            </div>
          </div>

          {/* Sidebar */}
          <aside className="lg:col-span-4 flex flex-col gap-4">
            <div className="lg:sticky lg:top-20 flex flex-col gap-4">
              <div className="bg-surface-container-lowest border border-outline-variant rounded-md p-5 flex flex-col gap-4 shadow-sm">
                <div className="flex items-baseline justify-between gap-2">
                  <div className="flex flex-col">
                    <span className="font-headline text-headline-md text-on-surface tabular-nums">
                      {formatNumber(listing.rent)} kr
                    </span>
                    <span className="font-body text-body-md text-on-surface-variant">
                      {lang === "sv" ? "per månad" : "per month"}
                    </span>
                  </div>
                  <span className="font-body text-body-md text-on-surface-variant tabular-nums">
                    {listing.size} {dict.common.sqm}
                  </span>
                </div>

                <div className="flex flex-col gap-1.5 font-body text-body-md text-on-surface-variant border-y border-outline-variant py-3">
                  <span className="flex items-center gap-2">
                    <span className="material-symbols-outlined text-primary text-[18px]" aria-hidden="true">
                      event
                    </span>
                    {dict.listing.moveIn}: {formatMoveIn(listing.moveIn, lang)}
                  </span>
                  <span className="flex items-center gap-2">
                    <span className="material-symbols-outlined text-primary text-[18px]" aria-hidden="true">
                      description
                    </span>
                    {lease[lang]}
                  </span>
                  <span className="flex items-center gap-2">
                    <span className="material-symbols-outlined text-primary text-[18px]" aria-hidden="true">
                      schedule
                    </span>
                    {lang === "sv" ? "Status" : "Status"}: {statusLabel(listing.status, lang)}
                  </span>
                </div>

                <h2 className="font-headline text-title-md text-on-surface">
                  {dict.listing.contactTitle}
                </h2>
                <ContactReveal listing={listing} lang={lang} />
              </div>

              <div className="bg-surface-container-lowest border border-outline-variant rounded-md p-5 flex flex-col gap-3">
                <h2 className="font-label text-label-lg text-on-surface">{dict.listing.landlord}</h2>
                <div className="flex items-center gap-3">
                  <span className="w-11 h-11 rounded-full bg-primary text-on-primary font-label text-title-md flex items-center justify-center shrink-0">
                    {(listing.landlord?.company || listing.contactName)
                      .split(" ")
                      .filter(Boolean)
                      .slice(0, 2)
                      .map((part) => part[0]?.toUpperCase())
                      .join("")}
                  </span>
                  <div className="flex flex-col min-w-0">
                    <span className="font-label text-label-lg text-on-surface truncate">
                      {listing.landlord?.company || listing.contactName}
                    </span>
                    <span className="font-body text-label-md text-on-surface-variant flex items-center gap-1">
                      <span className="material-symbols-outlined text-success text-[14px]" aria-hidden="true">
                        verified
                      </span>
                      {dict.common.verifiedLandlord}
                    </span>
                  </div>
                </div>
                <p className="font-body text-label-sm text-on-surface-variant">
                  {lang === "sv"
                    ? "HyrDirekt.se tar ingen avgift från hyresgästen. Betala aldrig deposition innan du har sett bostaden eller lokalen."
                    : "HyrDirekt.se charges no fee to tenants. Never pay a deposit before viewing the home or space."}
                </p>
                {listing.expiresAt ? (
                  <p className="font-body text-label-sm text-on-surface-variant tabular-nums">
                    {dict.listing.expires}: {formatDate(listing.expiresAt)}
                  </p>
                ) : null}
              </div>
            </div>
          </aside>
        </div>

        {related.length > 0 ? (
          <section aria-labelledby="similar-heading" className="px-4 md:px-0 mt-12">
            <h2 id="similar-heading" className="font-headline text-headline-md text-on-surface mb-5">
              {dict.listing.similar}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {related.map((item) => (
                <ListingCard key={item.id} listing={item} lang={lang} />
              ))}
            </div>
          </section>
        ) : null}
      </div>

      {/* Mobile sticky contact */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-surface-container-lowest border-t border-outline-variant p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] flex items-center gap-3">
        <div className="flex flex-col shrink-0">
          <span className="font-headline text-title-md text-on-surface tabular-nums">
            {formatNumber(listing.rent)} kr
          </span>
          <span className="font-body text-label-sm text-on-surface-variant">
            {lang === "sv" ? "per månad" : "per month"}
          </span>
        </div>
        <div className="flex-1">
          <ContactReveal listing={listing} lang={lang} compact />
        </div>
      </div>
    </>
  );
}
