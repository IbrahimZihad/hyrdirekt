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
    title: lang === "sv" ? "Användarvillkor | HyrDirekt.se" : "Terms of use | HyrDirekt.se",
    description:
      lang === "sv"
        ? "Användarvillkor för HyrDirekt.se: regler för annonser, konton, moderering, ansvar och tvistlösning för hyresvärdar och hyresgäster."
        : "Terms of use for HyrDirekt.se: rules for listings, accounts, moderation, liability and dispute resolution for landlords and tenants.",
    path: "/anvandarvillkor",
  });
}

export default async function TermsPage() {
  const lang = await getLang();
  const dict = getDict(lang);
  const settings = getSettings();
  const sv = lang === "sv";

  const sections = sv
    ? [
        {
          title: "1. Om tjänsten",
          body: [
            "HyrDirekt.se är en marknadsplats som gör det möjligt för hyresvärdar att publicera lediga bostäder och lokaler och för hyresgäster att hitta och kontakta dem direkt.",
            "HyrDirekt.se är inte part i hyresavtalet, förmedlar inte bostäder och tar ingen provision. All kommunikation, visning och avtal sker direkt mellan hyresvärd och hyresgäst.",
          ],
        },
        {
          title: "2. Konto och behörighet",
          body: [
            "Du måste vara minst 18 år och ha rätt att ingå avtal för att skapa ett konto och publicera annonser.",
            "Du ansvarar för att uppgifterna i ditt konto är korrekta och för att skydda ditt lösenord. Konton får inte delas eller överlåtas.",
            "Vi får stänga av konton som bryter mot villkoren, publicerar bluffannonser eller missbrukar tjänsten.",
          ],
        },
        {
          title: "3. Annonser och publicering",
          body: [
            "Annonser ska vara sanningsenliga, aktuella och avse en bostad eller lokal som du har rätt att hyra ut. Ange korrekt hyra, yta, adress och inflyttsdatum.",
            "Nya och ändrade annonser kan granskas av en moderator innan publicering. Vi kan begära kompletterande uppgifter eller avvisa annonser som inte uppfyller kraven.",
            "Annonser är aktiva i 30 dagar och kan förnyas. Du ansvarar själv för att ta bort eller markera annonsen som uthyrd när den inte längre är aktuell.",
            "Genom att ladda upp bilder bekräftar du att du har rätt att använda dem och att de visar det objekt som annonsen avser.",
          ],
        },
        {
          title: "4. Förbjudet innehåll",
          body: [
            "Det är förbjudet att publicera annonser som är vilseledande, diskriminerande, olagliga eller som avser prostitution, vapen, narkotika eller andra illegala ändamål.",
            "Det är förbjudet att begära förskottsbetalning eller deposition innan visning, att utge sig för att vara någon annan eller att samla in kontaktuppgifter automatiskt.",
            "Annonser får inte innehålla skadlig kod, spam, länkar till bedrägliga sajter eller upphovsrättsligt skyddat material som du saknar rättighet till.",
          ],
        },
        {
          title: "5. Moderering och borttagning",
          body: [
            "Vi granskar anmälningar och kan dölja, ändra eller radera annonser som misstänks bryta mot villkoren. Allvarliga överträdelser kan leda till avstängning och rapportering till polis.",
            "Du kan anmäla en annons via knappen ”Anmäl annons”. Anmälningar behandlas konfidentiellt och din e-postadress delas inte med annonsören.",
          ],
        },
        {
          title: "6. Avgifter",
          body: [
            "Publicering av annonser är gratis för hyresvärdar. HyrDirekt.se tar ingen avgift från hyresgäster och ingen provision vid tecknat avtal.",
            "Eventuella framtida betaltjänster kommer att tydliggöras innan de används och kräver ditt aktiva godkännande.",
          ],
        },
        {
          title: "7. Ansvar och garantier",
          body: [
            "Tjänsten tillhandahålls i befintligt skick. Vi garanterar inte att alla annonser är korrekta, att en bostad eller lokal är ledig eller att en hyresgäst är lämplig.",
            "HyrDirekt.se ansvarar inte för skador som uppstår i samband med visning, avtal, betalning eller kontakter som förmedlas via tjänsten. Betala aldrig deposition innan du har sett objektet.",
            "Vi ansvarar inte för indirekta skador, utebliven vinst eller förlust av data, i den utsträckning det är tillåtet enligt svensk lag.",
          ],
        },
        {
          title: "8. Immateriella rättigheter",
          body: [
            "HyrDirekt.se, logotypen och tjänstens innehåll tillhör oss eller våra licensgivare. Du får inte kopiera, skrapa eller återanvända tjänsten utan skriftligt tillstånd.",
            "Du behåller rättigheterna till dina annonsbilder och texter men ger oss en icke-exklusiv licens att visa dem inom tjänsten och i marknadsföring av sajten.",
          ],
        },
        {
          title: "9. Tillgänglighet och ändringar",
          body: [
            "Vi strävar efter hög tillgänglighet men kan tillfälligt stänga tjänsten för underhåll. Vi ansvarar inte för avbrott som beror på omständigheter utanför vår kontroll.",
            "Vi kan ändra dessa villkor. Väsentliga ändringar meddelas på sajten och gäller från publiceringsdatum. Senast uppdaterad: " + LAST_UPDATED + ".",
          ],
        },
        {
          title: "10. Tillämplig lag och tvister",
          body: [
            `Svensk lag tillämpas på dessa villkor. Tvister ska i första hand lösas i samförstånd. Om vi inte kommer överens kan tvisten prövas av allmän domstol med ${settings.city} tingsrätt som första instans, om inte konsumentlagstiftning tvingar annat.`,
            "Frågor om villkoren skickas till " + settings.supportEmail + ".",
          ],
        },
      ]
    : [
        {
          title: "1. About the service",
          body: [
            "HyrDirekt.se is a marketplace that lets landlords publish available homes and commercial spaces and lets tenants find and contact them directly.",
            "HyrDirekt.se is not a party to the lease, does not broker properties and charges no commission. All communication, viewings and agreements take place directly between landlord and tenant.",
          ],
        },
        {
          title: "2. Accounts and eligibility",
          body: [
            "You must be at least 18 years old and legally able to enter into contracts to create an account and publish listings.",
            "You are responsible for keeping your account details accurate and for protecting your password. Accounts may not be shared or transferred.",
            "We may suspend accounts that breach these terms, publish fraudulent listings or abuse the service.",
          ],
        },
        {
          title: "3. Listings and publishing",
          body: [
            "Listings must be truthful, current and concern a home or space you have the right to rent out. State the correct rent, size, address and move-in date.",
            "New and edited listings may be reviewed by a moderator before publishing. We may request additional information or reject listings that do not meet our requirements.",
            "Listings remain active for 30 days and can be renewed. You are responsible for removing a listing or marking it as rented when it is no longer available.",
            "By uploading photos you confirm that you have the right to use them and that they show the property in the listing.",
          ],
        },
        {
          title: "4. Prohibited content",
          body: [
            "It is prohibited to publish listings that are misleading, discriminatory, illegal or that concern prostitution, weapons, narcotics or other illegal purposes.",
            "It is prohibited to request advance payment or a deposit before a viewing, to impersonate someone else or to collect contact details automatically.",
            "Listings may not contain malicious code, spam, links to fraudulent sites or copyrighted material you do not have the right to use.",
          ],
        },
        {
          title: "5. Moderation and removal",
          body: [
            "We review reports and may hide, edit or delete listings suspected of breaching the terms. Serious violations may lead to suspension and reporting to the police.",
            "You can report a listing via the “Report listing” button. Reports are handled confidentially and your email address is not shared with the advertiser.",
          ],
        },
        {
          title: "6. Fees",
          body: [
            "Publishing listings is free for landlords. HyrDirekt.se charges no fee to tenants and no commission on signed agreements.",
            "Any future paid services will be clearly presented before use and require your active consent.",
          ],
        },
        {
          title: "7. Liability and warranties",
          body: [
            "The service is provided as is. We do not guarantee that all listings are accurate, that a property is available or that a tenant is suitable.",
            "HyrDirekt.se is not liable for damage arising in connection with viewings, agreements, payments or contacts made through the service. Never pay a deposit before viewing the property.",
            "We are not liable for indirect damage, loss of profit or loss of data, to the extent permitted by Swedish law.",
          ],
        },
        {
          title: "8. Intellectual property",
          body: [
            "HyrDirekt.se, the logo and the service content belong to us or our licensors. You may not copy, scrape or reuse the service without written permission.",
            "You retain the rights to your listing photos and texts but grant us a non-exclusive licence to display them within the service and in marketing of the site.",
          ],
        },
        {
          title: "9. Availability and changes",
          body: [
            "We aim for high availability but may temporarily close the service for maintenance. We are not liable for interruptions caused by circumstances beyond our control.",
            "We may change these terms. Material changes are announced on the site and apply from the date of publication. Last updated: " + LAST_UPDATED + ".",
          ],
        },
        {
          title: "10. Governing law and disputes",
          body: [
            `Swedish law applies to these terms. Disputes should first be resolved amicably. If we cannot agree, the dispute may be tried by a Swedish court with ${settings.city} District Court as the first instance, unless consumer legislation requires otherwise.`,
            "Questions about the terms can be sent to " + settings.supportEmail + ".",
          ],
        },
      ];

  return (
    <>
      <JsonLd
        data={breadcrumbJsonLd([
          { name: dict.listing.breadcrumbHome, path: "/" },
          { name: dict.legal.termsTitle, path: "/anvandarvillkor" },
        ])}
      />
      <article className="max-w-3xl mx-auto px-4 md:px-6 py-10 md:py-14 flex flex-col gap-6">
        <header className="flex flex-col gap-2">
          <span className="font-label text-label-sm uppercase tracking-wide text-primary">
            {sv ? "Juridik" : "Legal"}
          </span>
          <h1 className="font-headline text-headline-lg text-on-surface">{dict.legal.termsTitle}</h1>
          <p className="font-body text-body-md text-on-surface-variant">
            {dict.legal.lastUpdated}: <time dateTime={LAST_UPDATED}>{LAST_UPDATED}</time>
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
          <Link href="/integritetspolicy" className="font-label text-label-md text-primary hover:underline">
            {dict.footer.privacy}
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
