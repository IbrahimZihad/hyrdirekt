import Link from "next/link";
import { getLang } from "@/lib/auth";
import { Logo } from "@/components/Logo";
import { LanguageToggle } from "@/components/LanguageToggle";
import { getDict } from "@/lib/i18n";

export default async function AuthLayout({ children }: { children: React.ReactNode }) {
  const lang = await getLang();
  const dict = getDict(lang);

  return (
    <div className="min-h-screen flex flex-col bg-surface">
      <header className="border-b border-outline-variant bg-surface-container-lowest">
        <div className="max-w-7xl mx-auto px-4 md:px-6 h-14 md:h-16 flex items-center justify-between gap-3">
          <Link href="/" className="flex items-center gap-2.5" aria-label="HyrDirekt.se – startsida">
            <Logo size={28} />
            <span className="font-headline text-title-lg text-on-surface tracking-tight">
              HyrDirekt.se
            </span>
          </Link>
          <div className="flex items-center gap-3">
            <LanguageToggle lang={lang} />
            <Link
              href="/annonser"
              className="hidden sm:inline-flex items-center gap-1 font-label text-label-lg text-on-surface-variant hover:text-primary"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                arrow_back
              </span>
              {dict.nav.all}
            </Link>
          </div>
        </div>
      </header>
      <main className="flex-1">{children}</main>
      <footer className="border-t border-outline-variant bg-surface-container-lowest">
        <div className="max-w-7xl mx-auto px-4 md:px-6 py-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
          <p className="font-body text-label-sm text-on-surface-variant">{dict.common.gdpr}</p>
          <div className="flex items-center gap-4">
            <Link
              href="/integritetspolicy"
              className="font-body text-label-sm text-on-surface-variant hover:text-primary"
            >
              {dict.footer.privacy}
            </Link>
            <Link
              href="/anvandarvillkor"
              className="font-body text-label-sm text-on-surface-variant hover:text-primary"
            >
              {dict.footer.terms}
            </Link>
            <Link
              href="/kontakt"
              className="font-body text-label-sm text-on-surface-variant hover:text-primary"
            >
              {dict.footer.contact}
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
