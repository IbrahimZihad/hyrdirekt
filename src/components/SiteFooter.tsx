import Link from "next/link";
import { getDict } from "@/lib/i18n";
import { CATEGORIES, CITIES, citySlug } from "@/lib/categories";
import type { Lang, SiteSettings } from "@/types";
import { Logo } from "./Logo";

export function SiteFooter({ lang, settings }: { lang: Lang; settings: SiteSettings }) {
  const dict = getDict(lang);
  const year = new Date().getFullYear();

  return (
    <footer className="bg-surface-container-lowest border-t border-outline-variant pb-16 md:pb-0">
      <div className="max-w-7xl mx-auto px-4 md:px-6 pt-10 pb-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
        <div className="flex flex-col gap-3">
          <Link href="/" className="flex items-center gap-2.5" aria-label="HyrDirekt.se">
            <Logo size={26} />
            <span className="font-headline text-title-lg text-on-surface">HyrDirekt.se</span>
          </Link>
          <p className="font-body text-body-md text-on-surface-variant max-w-xs">
            {lang === "sv"
              ? "Sveriges raka marknadsplats för bostäder och lokaler. Direktkontakt med hyresvärden – utan mellanhänder eller avgifter."
              : "Sweden's straightforward marketplace for homes and commercial spaces. Direct contact with the landlord – no middlemen or fees."}
          </p>
          <p className="font-body text-label-sm text-on-surface-variant">{dict.common.gdpr}</p>
        </div>

        <nav aria-label={lang === "sv" ? "Kategorier" : "Categories"} className="flex flex-col gap-2">
          <h2 className="font-headline text-label-lg text-on-surface mb-1">
            {lang === "sv" ? "Kategorier" : "Categories"}
          </h2>
          {CATEGORIES.map((cat) => (
            <Link
              key={cat.key}
              href={`/annonser/${cat.key}`}
              className="font-body text-body-md text-on-surface-variant hover:text-primary w-fit"
            >
              {cat[lang === "sv" ? "svPlural" : "enPlural"]}
            </Link>
          ))}
        </nav>

        <nav aria-label={lang === "sv" ? "Städer" : "Cities"} className="flex flex-col gap-2">
          <h2 className="font-headline text-label-lg text-on-surface mb-1">
            {lang === "sv" ? "Städer" : "Cities"}
          </h2>
          {CITIES.map((city) => (
            <Link
              key={city.sv}
              href={`/annonser?city=${encodeURIComponent(city.sv)}`}
              className="font-body text-body-md text-on-surface-variant hover:text-primary w-fit"
            >
              {lang === "sv" ? city.sv : city.en}
            </Link>
          ))}
          <Link href="/annonser" className="font-body text-body-md text-primary hover:underline w-fit mt-1">
            {dict.footer.allListings} →
          </Link>
          <Link href="/skapa-annons" className="font-body text-body-md text-primary hover:underline w-fit">
            {dict.footer.create} →
          </Link>
        </nav>

        <div className="flex flex-col gap-2">
          <h2 className="font-headline text-label-lg text-on-surface mb-1">
            {lang === "sv" ? "Kontakt & juridik" : "Contact & legal"}
          </h2>
          <address className="not-italic flex flex-col gap-1 font-body text-body-md text-on-surface-variant">
            <span className="font-semibold text-on-surface">{settings.businessName}</span>
            <span>
              {settings.streetAddress}, {settings.postalCode} {settings.city}
            </span>
            <a href={`tel:${settings.supportPhone.replace(/\s/g, "")}`} className="hover:text-primary tabular-nums">
              {settings.supportPhone}
            </a>
            <a href={`mailto:${settings.supportEmail}`} className="hover:text-primary">
              {settings.supportEmail}
            </a>
            <span className="font-label text-label-sm">
              {dict.footer.orgNumber}: {settings.orgNumber}
            </span>
          </address>
          <div className="flex flex-wrap gap-x-4 gap-y-1 pt-1">
            <Link href="/om-oss" className="font-body text-body-md text-on-surface-variant hover:text-primary">
              {dict.footer.about}
            </Link>
            <Link href="/kontakt" className="font-body text-body-md text-on-surface-variant hover:text-primary">
              {dict.footer.contact}
            </Link>
            <Link href="/integritetspolicy" className="font-body text-body-md text-on-surface-variant hover:text-primary">
              {dict.footer.privacy}
            </Link>
            <Link href="/anvandarvillkor" className="font-body text-body-md text-on-surface-variant hover:text-primary">
              {dict.footer.terms}
            </Link>
          </div>
        </div>
      </div>

      <div className="border-t border-outline-variant">
        <div className="max-w-7xl mx-auto px-4 md:px-6 py-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
          <p className="font-body text-label-sm text-on-surface-variant tabular-nums">
            © {year} {settings.businessName}. {dict.footer.rights}
          </p>
          <p className="font-body text-label-sm text-on-surface-variant">{dict.footer.hosted}</p>
        </div>
      </div>
    </footer>
  );
}
