import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { getLang } from "@/lib/auth";
import { formatNumber } from "@/lib/format";
import { getDict } from "@/lib/i18n";
import { buildMetadata, breadcrumbJsonLd } from "@/lib/seo";
import { categoryCounts, cityCounts, countActiveListings, getSettings } from "@/lib/queries";
import { JsonLd } from "@/components/JsonLd";

export async function generateMetadata(): Promise<Metadata> {
  const lang = await getLang();
  return buildMetadata({
    lang,
    title: lang === "sv" ? "Om HyrDirekt.se – direktuthyrning utan mellanhänder" : "About HyrDirekt.se – direct rentals without middlemen",
    description:
      lang === "sv"
        ? "HyrDirekt.se är Sveriges raka marknadsplats för bostäder och lokaler. Läs om vår mission, hur vi arbetar mot bluffannonser och varför vi inte tar ut några avgifter."
        : "HyrDirekt.se is Sweden's straightforward marketplace for homes and commercial spaces. Read about our mission, how we fight scams and why we charge no fees.",
    path: "/om-oss",
  });
}

export default async function AboutPage() {
  const lang = await getLang();
  const dict = getDict(lang);
  const settings = getSettings();
  const total = countActiveListings();
  const cities = cityCounts().filter((c) => c.count > 0).length;
  const counts = categoryCounts();

  const categories = [
    { key: "lagenhet", label: lang === "sv" ? "Lägenheter" : "Apartments" },
    { key: "rum", label: lang === "sv" ? "Rum" : "Rooms" },
    { key: "villa-radhus", label: lang === "sv" ? "Villor & radhus" : "Houses" },
    { key: "butikslokal", label: lang === "sv" ? "Butikslokaler" : "Retail" },
    { key: "kontor", label: lang === "sv" ? "Kontor" : "Offices" },
    { key: "lager", label: lang === "sv" ? "Lager" : "Warehouses" },
    { key: "restaurang", label: lang === "sv" ? "Restauranger" : "Restaurants" },
  ];

  return (
    <>
      <JsonLd
        data={breadcrumbJsonLd([
          { name: dict.listing.breadcrumbHome, path: "/" },
          { name: dict.legal.aboutTitle, path: "/om-oss" },
        ])}
      />
      <div className="max-w-4xl mx-auto px-4 md:px-6 py-10 md:py-14 flex flex-col gap-8">
        <header className="flex flex-col gap-3">
          <span className="font-label text-label-sm uppercase tracking-wide text-primary">
            {lang === "sv" ? "Om oss" : "About us"}
          </span>
          <h1 className="font-headline text-display-lg-mobile md:text-headline-lg text-on-surface text-balance">
            {lang === "sv"
              ? "En rakare väg till bostad och lokal – direkt från hyresvärden"
              : "A straighter path to a home or space – directly from the landlord"}
          </h1>
          <p className="font-body text-body-lg text-on-surface-variant text-pretty">
            {lang === "sv"
              ? "HyrDirekt.se grundades för att göra uthyrning enkel för både hyresvärdar och hyresgäster. Inga köer, inga mellanhänder och inga dolda avgifter – bara direktkontakt mellan människor som vill hyra ut och hyra."
              : "HyrDirekt.se was founded to make renting simple for both landlords and tenants. No queues, no middlemen and no hidden fees – just direct contact between people who want to rent out and rent."}
          </p>
        </header>

        <div className="relative h-56 md:h-72 rounded-md overflow-hidden border border-outline-variant">
          <Image
            src="/images/auth-architecture.jpg"
            alt={lang === "sv" ? "Svensk sekelskiftsarkitektur" : "Swedish period architecture"}
            fill
            sizes="(max-width: 768px) 100vw, 900px"
            className="object-cover"
          />
        </div>

        <dl className="grid grid-cols-3 gap-3">
          {[
            { label: dict.home.statListings, value: formatNumber(total) },
            { label: lang === "sv" ? "städer" : "cities", value: String(Math.max(cities, 4)) },
            { label: lang === "sv" ? "avgift" : "fee", value: "0 kr" },
          ].map((stat) => (
            <div
              key={stat.label}
              className="bg-surface-container-lowest border border-outline-variant rounded-md p-4 flex flex-col"
            >
              <dd className="font-headline text-headline-md text-primary tabular-nums">{stat.value}</dd>
              <dt className="font-body text-label-md text-on-surface-variant">{stat.label}</dt>
            </div>
          ))}
        </dl>

        <section className="flex flex-col gap-3">
          <h2 className="font-headline text-headline-md text-on-surface">
            {lang === "sv" ? "Det här gör vi" : "What we do"}
          </h2>
          <p className="font-body text-body-lg text-on-surface-variant">
            {lang === "sv"
              ? "Vi samlar lediga bostäder och kommersiella lokaler i en snabb och lättnavigerad marknadsplats. Hyresvärden publicerar sin annons gratis och hyresgästen kontaktar direkt – via telefon, e-post eller WhatsApp. Vi tar aldrig betalt av hyresgästen och lägger oss inte i hyresavtalet."
              : "We bring available homes and commercial spaces together in a fast, easy-to-navigate marketplace. Landlords publish for free and tenants get in touch directly – by phone, email or WhatsApp. We never charge tenants and we don't interfere with the lease."}
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
            {[
              {
                icon: "bolt",
                title: lang === "sv" ? "Snabb publicering" : "Fast publishing",
                text: lang === "sv" ? "Annonsen granskas och publiceras normalt inom några timmar." : "Listings are reviewed and published within hours.",
              },
              {
                icon: "shield",
                title: lang === "sv" ? "Skydd mot bluffar" : "Scam protection",
                text: lang === "sv" ? "Kontaktuppgifter skyddas mot scraping och anmälningar granskas av moderatorer." : "Contact details are shielded from scraping and reports are reviewed by moderators.",
              },
              {
                icon: "payments",
                title: lang === "sv" ? "Helt gratis" : "Completely free",
                text: lang === "sv" ? "Inga avgifter för varken hyresvärd eller hyresgäst." : "No fees for landlords or tenants.",
              },
            ].map((item) => (
              <div key={item.icon} className="bg-surface-container-lowest border border-outline-variant rounded-md p-4 flex flex-col gap-2">
                <span className="material-symbols-outlined text-primary text-[24px]" aria-hidden="true">
                  {item.icon}
                </span>
                <h3 className="font-headline text-title-md text-on-surface">{item.title}</h3>
                <p className="font-body text-label-md text-on-surface-variant">{item.text}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="flex flex-col gap-3">
          <h2 className="font-headline text-headline-md text-on-surface">
            {lang === "sv" ? "Detta hittar du hos oss" : "What you'll find here"}
          </h2>
          <ul className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {categories.map((category) => (
              <li key={category.key}>
                <Link
                  href={`/annonser/${category.key}`}
                  className="flex items-center justify-between gap-2 px-3 py-2 rounded border border-outline-variant bg-surface-container-lowest font-body text-body-md text-on-surface hover:border-primary"
                >
                  <span>{category.label}</span>
                  <span className="font-label text-label-sm text-on-surface-variant tabular-nums">
                    {counts[category.key] ?? 0}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <section className="bg-primary text-on-primary rounded-md p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex flex-col gap-1">
            <h2 className="font-headline text-title-lg">
              {lang === "sv" ? "Har du något att hyra ut?" : "Do you have something to rent out?"}
            </h2>
            <p className="font-body text-body-md text-primary-container">
              {lang === "sv"
                ? "Publicera din annons gratis och nå hyresgäster i hela Sverige."
                : "Publish your listing for free and reach tenants across Sweden."}
            </p>
          </div>
          <Link
            href="/skapa-annons"
            className="shrink-0 px-5 py-2.5 rounded bg-secondary text-on-secondary font-label text-label-lg"
          >
            {dict.nav.create}
          </Link>
        </section>

        <section className="flex flex-col gap-2 border-t border-outline-variant pt-6">
          <h2 className="font-headline text-title-lg text-on-surface">
            {lang === "sv" ? "Kontakt" : "Contact"}
          </h2>
          <p className="font-body text-body-md text-on-surface-variant">
            {settings.businessName} • {settings.streetAddress}, {settings.postalCode} {settings.city} •{" "}
            {dict.footer.orgNumber}: {settings.orgNumber}
          </p>
          <p className="font-body text-body-md text-on-surface-variant">
            <a href={`mailto:${settings.supportEmail}`} className="text-primary hover:underline">
              {settings.supportEmail}
            </a>{" "}
            •{" "}
            <a href={`tel:${settings.supportPhone.replace(/\s/g, "")}`} className="text-primary hover:underline tabular-nums">
              {settings.supportPhone}
            </a>
          </p>
          <Link href="/kontakt" className="font-label text-label-md text-primary hover:underline w-fit">
            {dict.footer.contact} →
          </Link>
        </section>
      </div>
    </>
  );
}
