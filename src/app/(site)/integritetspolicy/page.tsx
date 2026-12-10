import type { Metadata } from "next";
import Link from "next/link";
import { getLang } from "@/lib/auth";
import { getDict } from "@/lib/i18n";
import { buildMetadata, breadcrumbJsonLd } from "@/lib/seo";
import { getSettings } from "@/lib/queries";
import { JsonLd } from "@/components/JsonLd";

const LAST_UPDATED = "2026-12-10";

export async function generateMetadata(): Promise<Metadata> {
  const lang = await getLang();
  return buildMetadata({
    lang,
    title: lang === "sv" ? "Integritetspolicy (GDPR) | HyrDirekt.se" : "Privacy policy (GDPR) | HyrDirekt.se",
    description:
      lang === "sv"
        ? "Så behandlar HyrDirekt.se personuppgifter enligt GDPR: vilka uppgifter vi samlar in, rättslig grund, lagringstider, cookies, säkerhet och dina rättigheter."
        : "How HyrDirekt.se processes personal data under GDPR: what we collect, legal basis, retention, cookies, security and your rights.",
    path: "/integritetspolicy",
  });
}

export default async function PrivacyPage() {
  const lang = await getLang();
  const dict = getDict(lang);
  const settings = getSettings();
  const sv = lang === "sv";

  const sections = sv
    ? [
        {
          title: "1. Personuppgiftsansvarig",
          body: [
            `${settings.businessName} (org.nr ${settings.orgNumber}), ${settings.streetAddress}, ${settings.postalCode} ${settings.city}, är personuppgiftsansvarig för behandlingen av personuppgifter på hyrdirekt.se.`,
            `Kontakt: ${settings.supportEmail}, ${settings.supportPhone}.`,
          ],
        },
        {
          title: "2. Vilka uppgifter vi behandlar",
          body: [
            "Kontouppgifter: namn, e-postadress, lösenord (lagras endast som scrypt-hash), telefonnummer och eventuellt företagsnamn.",
            "Annonsuppgifter: rubrik, beskrivning, adress, postnummer, stad, län, hyra, yta, antal rum, bilder, kontaktnamn, kontakttelefon och kontakt-e-post.",
            "Användningsdata: IP-adress som används för hastighetsbegränsning och skydd mot scraping och spam, samt antal visningar och kontaktvisningar per annons.",
            "Cookies: språkval (lang), inloggningssession (hd_session) och admin-session (hd_admin).",
            "Om du loggar in med Google tar vi emot namn och e-postadress från Google. Vi får aldrig tillgång till ditt Google-lösenord.",
          ],
        },
        {
          title: "3. Rättslig grund och ändamål",
          body: [
            "Fullgörande av avtal (art. 6.1 b GDPR): för att skapa och driva ditt konto, publicera annonser och möjliggöra kontakt mellan hyresvärd och hyresgäst.",
            "Berättigat intresse (art. 6.1 f GDPR): för att skydda tjänsten mot missbruk, bluffannonser, scraping och överbelastning, samt för att förbättra säkerheten.",
            "Rättslig förpliktelse (art. 6.1 c GDPR): för att uppfylla bokförings- och lagstadgade krav när sådana uppstår.",
            "Samtycke (art. 6.1 a GDPR): när du uttryckligen godkänner villkoren vid registrering eller publicering. Du kan när som helst återkalla samtycket.",
          ],
        },
        {
          title: "4. Cookies och lokal lagring",
          body: [
            "Vi använder endast nödvändiga cookies. lang sparar ditt språkval i upp till ett år. hd_session och hd_admin är httpOnly-sessionscookies som används för inloggning och löper ut efter 30 dagar eller vid utloggning.",
            "Vi använder ingen tredjepartscookie för annonsering eller spårning. Google Fonts laddas från Googles servrar och kan därför exponera din IP-adress för Google.",
          ],
        },
        {
          title: "5. Lagringstider",
          body: [
            "Konto- och kontaktuppgifter sparas så länge kontot är aktivt och därefter i upp till 24 månader för att hantera tvister och bokföring.",
            "Annonser och tillhörande bilder sparas i 30 dagar efter att annonsen gått ut eller tagits bort, om ingen rapport eller tvist kräver längre lagring.",
            "Kontaktvisningar (contact_events) sparas i 12 månader i aggregerad form för statistik och missbruksskydd.",
            "Tillfälliga säkerhetsloggar med IP-adress sparas högst 90 dagar.",
          ],
        },
        {
          title: "6. Mottagare av uppgifter",
          body: [
            "Hyresgäster kan se hyresvärdens kontaktuppgifter först efter att de aktivt klickat på ”Visa kontaktuppgifter”. Uppgifterna lämnas aldrig ut i sidans källkod eller till automatiska insamlare.",
            "Vi anlitar drift- och e-postleverantörer inom EU/EES som behandlar uppgifter enligt databehandlingsavtal. Vi säljer aldrig personuppgifter.",
            "Uppgifter kan lämnas ut till polis eller annan myndighet om laglig skyldighet föreligger.",
          ],
        },
        {
          title: "7. Säkerhet och skydd mot scraping",
          body: [
            "Lösenord hashas med scrypt och sessionscookies är httpOnly, SameSite=Lax och secure i produktion.",
            "Kontaktuppgifter visas endast via ett hastighetsbegränsat API efter ett aktivt klick, vilket försvårar automatisk insamling. Vi begränsar även antalet förfrågningar per IP-adress och annons.",
            "All trafik krypteras med HTTPS i produktion. Åtkomst till produktionsdata är begränsad till behörig personal.",
          ],
        },
        {
          title: "8. Dina rättigheter",
          body: [
            "Du har rätt att få tillgång till dina uppgifter, rätta felaktiga uppgifter, radera uppgifter, begränsa behandlingen, invända mot behandling som grundas på berättigat intresse samt få ut dina uppgifter i ett maskinläsbart format (dataportabilitet).",
            `Skicka din begäran till ${settings.supportEmail}. Vi svarar inom 30 dagar. Du kan också lämna klagomål till Integritetsskyddsmyndigheten (IMY), imy.se.`,
          ],
        },
        {
          title: "9. Ändringar",
          body: [
            "Vi kan uppdatera denna policy när tjänsten eller lagstiftningen ändras. Väsentliga ändringar meddelas på sajten. Senast uppdaterad: " + LAST_UPDATED + ".",
          ],
        },
      ]
    : [
        {
          title: "1. Data controller",
          body: [
            `${settings.businessName} (reg. no. ${settings.orgNumber}), ${settings.streetAddress}, ${settings.postalCode} ${settings.city}, Sweden, is the controller of personal data processed on hyrdirekt.se.`,
            `Contact: ${settings.supportEmail}, ${settings.supportPhone}.`,
          ],
        },
        {
          title: "2. What we process",
          body: [
            "Account data: name, email address, password (stored only as a scrypt hash), phone number and optional company name.",
            "Listing data: headline, description, address, postal code, city, county, rent, size, number of rooms, photos, contact name, contact phone and contact email.",
            "Usage data: IP address used for rate limiting and protection against scraping and spam, plus view and contact-reveal counts per listing.",
            "Cookies: language choice (lang), login session (hd_session) and admin session (hd_admin).",
            "If you sign in with Google we receive your name and email address from Google. We never receive your Google password.",
          ],
        },
        {
          title: "3. Legal basis and purpose",
          body: [
            "Performance of a contract (Art. 6(1)(b) GDPR): to create and operate your account, publish listings and enable contact between landlord and tenant.",
            "Legitimate interests (Art. 6(1)(f) GDPR): to protect the service against abuse, fraudulent listings, scraping and overload, and to improve security.",
            "Legal obligation (Art. 6(1)(c) GDPR): to meet accounting and statutory requirements where applicable.",
            "Consent (Art. 6(1)(a) GDPR): where you explicitly accept the terms at registration or publishing. You may withdraw consent at any time.",
          ],
        },
        {
          title: "4. Cookies and local storage",
          body: [
            "We only use necessary cookies. lang stores your language choice for up to one year. hd_session and hd_admin are httpOnly session cookies used for login, expiring after 30 days or on logout.",
            "We do not use third-party advertising or tracking cookies. Google Fonts is loaded from Google's servers and may therefore expose your IP address to Google.",
          ],
        },
        {
          title: "5. Retention",
          body: [
            "Account and contact data is kept while the account is active and for up to 24 months afterwards to handle disputes and accounting.",
            "Listings and related photos are kept for 30 days after expiry or removal, unless a report or dispute requires longer storage.",
            "Contact reveals (contact_events) are kept for 12 months in aggregated form for statistics and abuse prevention.",
            "Temporary security logs containing IP addresses are kept for no more than 90 days.",
          ],
        },
        {
          title: "6. Recipients",
          body: [
            "Tenants can see the landlord's contact details only after actively clicking “Show contact details”. Details are never included in the page source or exposed to automated collectors.",
            "We use hosting and email providers within the EU/EEA that process data under data processing agreements. We never sell personal data.",
            "Data may be disclosed to the police or other authorities where legally required.",
          ],
        },
        {
          title: "7. Security and anti-scraping",
          body: [
            "Passwords are hashed with scrypt and session cookies are httpOnly, SameSite=Lax and secure in production.",
            "Contact details are shown only through a rate-limited API after an active click, which makes automated collection harder. We also limit requests per IP address and listing.",
            "All traffic is encrypted with HTTPS in production. Access to production data is restricted to authorised staff.",
          ],
        },
        {
          title: "8. Your rights",
          body: [
            "You have the right to access your data, rectify inaccurate data, erase data, restrict processing, object to processing based on legitimate interests, and receive your data in a machine-readable format (data portability).",
            `Send your request to ${settings.supportEmail}. We respond within 30 days. You may also complain to the Swedish Authority for Privacy Protection (IMY), imy.se.`,
          ],
        },
        {
          title: "9. Changes",
          body: [
            "We may update this policy when the service or legislation changes. Material changes are announced on the site. Last updated: " + LAST_UPDATED + ".",
          ],
        },
      ];

  return (
    <>
      <JsonLd
        data={breadcrumbJsonLd([
          { name: dict.listing.breadcrumbHome, path: "/" },
          { name: dict.legal.privacyTitle, path: "/integritetspolicy" },
        ])}
      />
      <article className="max-w-3xl mx-auto px-4 md:px-6 py-10 md:py-14 flex flex-col gap-6">
        <header className="flex flex-col gap-2">
          <span className="font-label text-label-sm uppercase tracking-wide text-primary">
            {sv ? "Juridik" : "Legal"}
          </span>
          <h1 className="font-headline text-headline-lg text-on-surface">{dict.legal.privacyTitle}</h1>
          <p className="font-body text-body-md text-on-surface-variant">
            {dict.legal.lastUpdated}: <time dateTime={LAST_UPDATED}>{LAST_UPDATED}</time> • {dict.common.gdpr}
          </p>
        </header>

        <nav aria-label={sv ? "Innehåll" : "Contents"} className="bg-surface-container-low border border-outline-variant rounded-md p-4">
          <ol className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1 font-body text-body-md text-on-surface-variant">
            {sections.map((section, index) => (
              <li key={section.title}>
                <a href={`#section-${index + 1}`} className="hover:text-primary">
                  {section.title}
                </a>
              </li>
            ))}
          </ol>
        </nav>

        <div className="flex flex-col gap-6">
          {sections.map((section, index) => (
            <section key={section.title} id={`section-${index + 1}`} className="flex flex-col gap-2 scroll-mt-24">
              <h2 className="font-headline text-title-lg text-on-surface">{section.title}</h2>
              {section.body.map((paragraph) => (
                <p key={paragraph.slice(0, 40)} className="font-body text-body-md text-on-surface-variant leading-relaxed">
                  {paragraph}
                </p>
              ))}
            </section>
          ))}
        </div>

        <footer className="border-t border-outline-variant pt-4 flex flex-wrap gap-4">
          <Link href="/anvandarvillkor" className="font-label text-label-md text-primary hover:underline">
            {dict.footer.terms}
          </Link>
          <Link href="/kontakt" className="font-label text-label-md text-primary hover:underline">
            {dict.footer.contact}
          </Link>
          <Link href="/" className="font-label text-label-md text-on-surface-variant hover:text-primary">
            {dict.listing.breadcrumbHome}
          </Link>
        </footer>
      </article>
    </>
  );
}
