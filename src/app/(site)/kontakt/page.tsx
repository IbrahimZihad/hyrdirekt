import type { Metadata } from "next";
import Link from "next/link";
import { getLang } from "@/lib/auth";
import { getDict } from "@/lib/i18n";
import { buildMetadata, breadcrumbJsonLd, organizationJsonLd } from "@/lib/seo";
import { getSettings } from "@/lib/queries";
import { JsonLd } from "@/components/JsonLd";

export async function generateMetadata(): Promise<Metadata> {
  const lang = await getLang();
  return buildMetadata({
    lang,
    title: lang === "sv" ? "Kontakta HyrDirekt.se – support för hyresvärdar & hyresgäster" : "Contact HyrDirekt.se – support for landlords & tenants",
    description:
      lang === "sv"
        ? "Kontakta HyrDirekt.se via e-post eller telefon. Vi hjälper hyresvärdar och hyresgäster i hela Sverige med annonser, konton och rapportering av bluffannonser."
        : "Contact HyrDirekt.se by email or phone. We help landlords and tenants across Sweden with listings, accounts and scam reports.",
    path: "/kontakt",
  });
}

export default async function ContactPage() {
  const lang = await getLang();
  const dict = getDict(lang);
  const settings = getSettings();

  const faqs =
    lang === "sv"
      ? [
          {
            q: "Kostar det något att hyra via HyrDirekt.se?",
            a: "Nej. HyrDirekt.se tar ingen avgift från hyresgäster. Du betalar endast hyra och eventuell deposition direkt till hyresvärden enligt avtal.",
          },
          {
            q: "Hur rapporterar jag en misstänkt bluffannons?",
            a: "Öppna annonsen och klicka på ”Anmäl annons”. Vår moderator granskar anmälan. Betala aldrig deposition innan du har sett bostaden eller lokalen och träffat hyresvärden.",
          },
          {
            q: "Hur lång tid tar det innan min annons publiceras?",
            a: "Nya annonser granskas av en moderator och publiceras normalt inom några timmar under kontorstid.",
          },
        ]
      : [
          {
            q: "Does it cost anything to rent through HyrDirekt.se?",
            a: "No. HyrDirekt.se charges no fee to tenants. You only pay rent and any deposit directly to the landlord under your agreement.",
          },
          {
            q: "How do I report a suspected scam?",
            a: "Open the listing and click “Report listing”. Our moderator reviews the report. Never pay a deposit before viewing the property and meeting the landlord.",
          },
          {
            q: "How long does publishing take?",
            a: "New listings are reviewed by a moderator and normally published within a few hours during office hours.",
          },
        ];

  return (
    <>
      <JsonLd
        data={[
          organizationJsonLd(settings),
          breadcrumbJsonLd([
            { name: dict.listing.breadcrumbHome, path: "/" },
            { name: dict.legal.contactTitle, path: "/kontakt" },
          ]),
        ]}
      />
      <div className="max-w-5xl mx-auto px-4 md:px-6 py-10 md:py-14 flex flex-col gap-8">
        <header className="flex flex-col gap-2">
          <span className="font-label text-label-sm uppercase tracking-wide text-primary">
            {lang === "sv" ? "Kundservice" : "Customer support"}
          </span>
          <h1 className="font-headline text-headline-lg text-on-surface">{dict.legal.contactTitle}</h1>
          <p className="font-body text-body-lg text-on-surface-variant max-w-2xl">
            {dict.legal.contactSubtitle}
          </p>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <section className="bg-surface-container-lowest border border-outline-variant rounded-md p-5 flex flex-col gap-3">
            <h2 className="font-headline text-title-lg text-on-surface">
              {lang === "sv" ? "Företagsuppgifter" : "Company details"}
            </h2>
            <address className="not-italic flex flex-col gap-1.5 font-body text-body-md text-on-surface-variant">
              <span className="font-label text-label-lg text-on-surface">{settings.businessName}</span>
              <span>
                {settings.streetAddress}
                <br />
                {settings.postalCode} {settings.city}
                <br />
                {settings.region}, {settings.country}
              </span>
              <span className="tabular-nums">
                {dict.footer.orgNumber}: {settings.orgNumber}
              </span>
            </address>
          </section>

          <section className="bg-surface-container-lowest border border-outline-variant rounded-md p-5 flex flex-col gap-3">
            <h2 className="font-headline text-title-lg text-on-surface">
              {lang === "sv" ? "Kontaktvägar" : "Ways to reach us"}
            </h2>
            <div className="flex flex-col gap-2">
              <a
                href={`mailto:${settings.supportEmail}`}
                className="flex items-center gap-3 px-3 py-2.5 rounded border border-outline-variant hover:border-primary"
              >
                <span className="material-symbols-outlined text-primary text-[20px]" aria-hidden="true">
                  mail
                </span>
                <span className="flex flex-col">
                  <span className="font-label text-label-md text-on-surface">{dict.footer.email}</span>
                  <span className="font-body text-body-md text-on-surface-variant break-all">
                    {settings.supportEmail}
                  </span>
                </span>
              </a>
              <a
                href={`tel:${settings.supportPhone.replace(/\s/g, "")}`}
                className="flex items-center gap-3 px-3 py-2.5 rounded border border-outline-variant hover:border-primary"
              >
                <span className="material-symbols-outlined text-primary text-[20px]" aria-hidden="true">
                  call
                </span>
                <span className="flex flex-col">
                  <span className="font-label text-label-md text-on-surface">{dict.footer.phone}</span>
                  <span className="font-body text-body-md text-on-surface-variant tabular-nums">
                    {settings.supportPhone}
                  </span>
                </span>
              </a>
            </div>
            <p className="font-body text-label-sm text-on-surface-variant">
              {lang === "sv"
                ? "Telefontid vardagar 09:00–16:00. Vi svarar på e-post inom en arbetsdag."
                : "Phone hours weekdays 09:00–16:00. We reply to email within one business day."}
            </p>
          </section>
        </div>

        <section className="bg-surface-container-low border border-outline-variant rounded-md p-5 flex flex-col gap-3">
          <h2 className="font-headline text-title-lg text-on-surface">
            {lang === "sv" ? "Vanliga frågor" : "Frequently asked questions"}
          </h2>
          <dl className="flex flex-col gap-3">
            {faqs.map((faq) => (
              <div key={faq.q} className="flex flex-col gap-1 border-b border-outline-variant last:border-0 pb-3 last:pb-0">
                <dt className="font-label text-label-lg text-on-surface">{faq.q}</dt>
                <dd className="font-body text-body-md text-on-surface-variant">{faq.a}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section className="flex flex-wrap items-center gap-3">
          <Link
            href="/annonser"
            className="px-4 py-2 rounded bg-primary text-on-primary font-label text-label-lg"
          >
            {dict.nav.all}
          </Link>
          <Link
            href="/skapa-annons"
            className="px-4 py-2 rounded bg-secondary text-on-secondary font-label text-label-lg"
          >
            {dict.nav.create}
          </Link>
          <Link
            href="/integritetspolicy"
            className="font-label text-label-md text-primary hover:underline"
          >
            {dict.footer.privacy}
          </Link>
        </section>
      </div>
    </>
  );
}
