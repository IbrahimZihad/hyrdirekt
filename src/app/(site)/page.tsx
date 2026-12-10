import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { getLang } from "@/lib/auth";
import { CATEGORIES, CITIES, citySlug } from "@/lib/categories";
import { formatNumber } from "@/lib/format";
import { getDict } from "@/lib/i18n";
import {
  buildMetadata,
  KEYWORDS,
  organizationJsonLd,
  websiteJsonLd,
} from "@/lib/seo";
import {
  categoryCounts,
  cityCounts,
  countActiveListings,
  getSettings,
  listPublicListings,
  toCard,
} from "@/lib/queries";
import { JsonLd } from "@/components/JsonLd";
import { ListingCard } from "@/components/ListingCard";

export async function generateMetadata(): Promise<Metadata> {
  const lang = await getLang();
  const settings = getSettings();
  return buildMetadata({
    lang,
    title: settings.defaultTitle,
    description: settings.defaultDescription,
    path: "/",
    keywords: KEYWORDS.home,
  });
}

const CITY_IMAGES: Record<string, string> = {
  Stockholm: "/images/apt-sodermalm.jpg",
  Göteborg: "/images/apt-linnestaden.jpg",
  Malmö: "/images/warehouse-malmo.jpg",
  Uppsala: "/images/radhus-uppsala.jpg",
};

const COMMERCIAL_CATEGORIES = ["butikslokal", "kontor", "lager", "restaurang"];

export default async function HomePage() {
  const lang = await getLang();
  const dict = getDict(lang);
  const settings = getSettings();

  const latest = listPublicListings({ limit: 6 });
  const commercial = listPublicListings({ limit: 40 })
    .filter((l) => COMMERCIAL_CATEGORIES.includes(l.category))
    .slice(0, 3);
  const counts = categoryCounts();
  const cityStats = cityCounts();
  const totalActive = countActiveListings();
  const citiesWithListings = cityStats.filter((c) => c.count > 0).length;

  return (
    <>
      <JsonLd data={[organizationJsonLd(settings), websiteJsonLd(settings)]} />

      {/* Hero */}
      <section className="bg-surface-container-lowest border-b border-outline-variant py-12 md:py-16">
        <div className="max-w-5xl mx-auto px-4 md:px-6 flex flex-col items-center text-center gap-8">
          <div className="flex flex-col gap-3 max-w-3xl">
            <nav
              aria-label={lang === "sv" ? "Plats" : "Location"}
              className="font-label text-label-sm uppercase tracking-wide text-primary"
            >
              {lang === "sv"
                ? "Bostäder & lokaler i hela Sverige"
                : "Homes & commercial spaces across Sweden"}
            </nav>
            <h1 className="font-headline text-display-lg-mobile md:text-display-lg text-on-surface text-balance">
              {dict.home.heroTitle}
            </h1>
            <p className="font-body text-body-lg text-on-surface-variant text-pretty">
              {dict.home.heroSubtitle}
            </p>
          </div>

          <form
            action="/annonser"
            method="get"
            className="w-full max-w-4xl bg-surface-container-lowest border border-outline-variant rounded-2xl md:rounded-full p-2 shadow-sm grid grid-cols-1 md:grid-cols-12 gap-2 items-center"
          >
            <div className="md:col-span-4 flex items-center gap-2 px-4 py-2 border-b md:border-b-0 md:border-r border-outline-variant">
              <span className="material-symbols-outlined text-primary text-[20px] shrink-0" aria-hidden="true">
                category
              </span>
              <label htmlFor="hero-category" className="sr-only">
                {dict.search.category}
              </label>
              <select
                id="hero-category"
                name="category"
                defaultValue=""
                className="w-full border-0 bg-transparent p-0 font-body text-body-md text-on-surface focus:ring-0"
              >
                <option value="">{dict.home.searchCategory}</option>
                {CATEGORIES.map((cat) => (
                  <option key={cat.key} value={cat.key}>
                    {cat[lang === "sv" ? "sv" : "en"]}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-6 flex items-center gap-2 px-4 py-2">
              <span className="material-symbols-outlined text-primary text-[20px] shrink-0" aria-hidden="true">
                location_on
              </span>
              <label htmlFor="hero-q" className="sr-only">
                {dict.search.city}
              </label>
              <input
                id="hero-q"
                type="text"
                name="q"
                placeholder={dict.home.searchPlaceholder}
                className="w-full border-0 bg-transparent p-0 font-body text-body-md text-on-surface placeholder:text-on-surface-variant/70 focus:ring-0"
              />
            </div>

            <div className="md:col-span-2">
              <button
                type="submit"
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl md:rounded-full bg-primary text-on-primary font-label text-label-lg hover:bg-primary-40 transition-colors duration-state-change"
              >
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  search
                </span>
                <span>{dict.common.search}</span>
              </button>
            </div>
          </form>

          <div className="flex flex-wrap items-center justify-center gap-2.5">
            {CATEGORIES.slice(0, 6).map((cat) => (
              <Link
                key={cat.key}
                href={`/annonser/${cat.key}`}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-surface-container-lowest text-on-surface border border-outline-variant font-label text-label-md hover:border-primary hover:text-primary transition-colors duration-state-change"
              >
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  {cat.icon}
                </span>
                <span>
                  {cat[lang === "sv" ? "svPlural" : "enPlural"]}
                  {counts[cat.key] ? ` (${counts[cat.key]})` : ""}
                </span>
              </Link>
            ))}
          </div>

          <dl className="grid grid-cols-3 gap-6 md:gap-12 pt-2 w-full max-w-xl">
            <div className="flex flex-col items-center">
              <dt className="font-body text-label-sm text-on-surface-variant order-2">
                {dict.home.statListings}
              </dt>
              <dd className="font-headline text-headline-md text-primary tabular-nums order-1">
                {formatNumber(totalActive)}
              </dd>
            </div>
            <div className="flex flex-col items-center border-x border-outline-variant">
              <dt className="font-body text-label-sm text-on-surface-variant order-2">
                {dict.home.statCities}
              </dt>
              <dd className="font-headline text-headline-md text-primary tabular-nums order-1">
                {Math.max(citiesWithListings, CITIES.length)}
              </dd>
            </div>
            <div className="flex flex-col items-center">
              <dt className="font-body text-label-sm text-on-surface-variant order-2">
                {lang === "sv" ? "avgift för hyresgäst" : "tenant fee"}
              </dt>
              <dd className="font-headline text-headline-md text-primary tabular-nums order-1">0 kr</dd>
            </div>
          </dl>
        </div>
      </section>

      {/* Latest listings */}
      <section className="max-w-7xl mx-auto px-4 md:px-6 py-12">
        <div className="flex items-end justify-between gap-4 mb-6">
          <div className="flex flex-col gap-1">
            <h2 className="font-headline text-headline-lg text-on-surface">{dict.home.latest}</h2>
            <p className="font-body text-body-md text-on-surface-variant">
              {dict.home.latestSubtitle}
            </p>
          </div>
          <Link
            href="/annonser"
            className="hidden sm:inline-flex font-label text-label-lg text-primary hover:underline shrink-0"
          >
            {dict.common.showAll} →
          </Link>
        </div>

        {latest.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
            {latest.map((listing, index) => (
              <ListingCard
                key={listing.id}
                listing={toCard(listing)}
                lang={lang}
                priority={index < 3}
              />
            ))}
          </div>
        ) : (
          <p className="font-body text-body-lg text-on-surface-variant py-12 text-center">
            {dict.search.noResults}
          </p>
        )}

        <div className="mt-8 flex justify-center sm:hidden">
          <Link
            href="/annonser"
            className="px-5 py-2.5 rounded bg-primary text-on-primary font-label text-label-lg"
          >
            {dict.common.showAll}
          </Link>
        </div>
      </section>

      {/* How it works */}
      <section id="hur-det-fungerar" className="bg-surface-container-low border-y border-outline-variant">
        <div className="max-w-7xl mx-auto px-4 md:px-6 py-12 md:py-16">
          <div className="flex flex-col gap-1 max-w-2xl mb-8">
            <h2 className="font-headline text-headline-lg text-on-surface">{dict.home.howTitle}</h2>
            <p className="font-body text-body-md text-on-surface-variant">{dict.home.howSubtitle}</p>
          </div>
          <ol className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {[
              { n: "1", icon: "search", title: dict.home.step1Title, text: dict.home.step1Text },
              { n: "2", icon: "call", title: dict.home.step2Title, text: dict.home.step2Text },
              { n: "3", icon: "key", title: dict.home.step3Title, text: dict.home.step3Text },
            ].map((step) => (
              <li
                key={step.n}
                className="bg-surface-container-lowest border border-outline-variant rounded-md p-5 flex flex-col gap-3"
              >
                <div className="flex items-center gap-3">
                  <span className="w-9 h-9 rounded-full bg-primary text-on-primary font-headline text-title-md flex items-center justify-center tabular-nums">
                    {step.n}
                  </span>
                  <span className="material-symbols-outlined text-primary text-[24px]" aria-hidden="true">
                    {step.icon}
                  </span>
                </div>
                <h3 className="font-headline text-title-lg text-on-surface">{step.title}</h3>
                <p className="font-body text-body-md text-on-surface-variant">{step.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Cities */}
      <section className="max-w-7xl mx-auto px-4 md:px-6 py-12">
        <div className="flex flex-col gap-1 mb-6">
          <h2 className="font-headline text-headline-lg text-on-surface">{dict.home.citiesTitle}</h2>
          <p className="font-body text-body-md text-on-surface-variant">{dict.home.citiesSubtitle}</p>
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {CITIES.map((city) => {
            const count = cityStats.find((c) => c.city === city.sv)?.count ?? 0;
            return (
              <Link
                key={city.sv}
                href={`/annonser?city=${encodeURIComponent(city.sv)}`}
                className="group relative h-40 md:h-48 rounded-md overflow-hidden border border-outline-variant"
              >
                <Image
                  src={CITY_IMAGES[city.sv] || "/images/apt-sodermalm.jpg"}
                  alt={`${lang === "sv" ? "Bostäder och lokaler" : "Homes and spaces"} – ${city.sv}`}
                  fill
                  sizes="(max-width: 1024px) 50vw, 25vw"
                  className="object-cover transition-transform duration-300 group-hover:scale-105"
                />
                <span className="absolute inset-0 bg-gradient-to-t from-dark-slate/80 via-dark-slate/20 to-transparent" />
                <span className="absolute bottom-3 left-3 right-3 flex items-end justify-between gap-2 text-on-dark-slate">
                  <span className="font-headline text-title-lg">{city[lang === "sv" ? "sv" : "en"]}</span>
                  <span className="font-label text-label-sm px-2 py-0.5 rounded-full bg-surface-container-lowest/95 text-on-surface tabular-nums">
                    {count} {count === 1 ? dict.search.result : dict.search.results}
                  </span>
                </span>
              </Link>
            );
          })}
        </div>
        <div className="mt-4 flex flex-wrap gap-3">
          {CATEGORIES.filter((c) => c.commercial).map((cat) => (
            <Link
              key={cat.key}
              href={`/annonser/${cat.key}/stockholm`}
              className="font-label text-label-md text-primary hover:underline"
            >
              {lang === "sv" ? `${cat.svPlural} i Stockholm` : `${cat.enPlural} in Stockholm`}
            </Link>
          ))}
        </div>
      </section>

      {/* Commercial */}
      {commercial.length > 0 ? (
        <section className="bg-surface-container-low border-y border-outline-variant">
          <div className="max-w-7xl mx-auto px-4 md:px-6 py-12">
            <div className="flex items-end justify-between gap-4 mb-6">
              <div className="flex flex-col gap-1">
                <h2 className="font-headline text-headline-lg text-on-surface">
                  {dict.home.commercialTitle}
                </h2>
                <p className="font-body text-body-md text-on-surface-variant">
                  {dict.home.commercialSubtitle}
                </p>
              </div>
              <Link
                href="/annonser?group=commercial"
                className="hidden sm:inline-flex font-label text-label-lg text-primary hover:underline shrink-0"
              >
                {dict.nav.commercial} →
              </Link>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {commercial.map((listing) => (
                <ListingCard key={listing.id} listing={toCard(listing)} lang={lang} />
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {/* CTA */}
      <section className="bg-primary text-on-primary">
        <div className="max-w-5xl mx-auto px-4 md:px-6 py-12 md:py-16 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex flex-col gap-2 max-w-xl">
            <h2 className="font-headline text-headline-lg text-on-primary">{dict.home.ctaTitle}</h2>
            <p className="font-body text-body-lg text-primary-container">{dict.home.ctaText}</p>
          </div>
          <Link
            href="/skapa-annons"
            className="shrink-0 inline-flex items-center justify-center gap-2 px-6 py-3 rounded bg-secondary text-on-secondary font-label text-label-lg hover:opacity-90 transition-opacity"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              add_circle
            </span>
            {dict.home.ctaButton}
          </Link>
        </div>
      </section>
    </>
  );
}
