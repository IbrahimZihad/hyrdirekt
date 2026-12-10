"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { getDict } from "@/lib/i18n";
import type { Lang } from "@/types";
import { LanguageToggle } from "./LanguageToggle";
import { Logo } from "./Logo";

interface HeaderUser {
  name: string;
  company?: string | null;
}

export function SiteHeader({ lang, user }: { lang: Lang; user: HeaderUser | null }) {
  const dict = getDict(lang);
  const pathname = usePathname();
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  const links = [
    { href: "/annonser?group=residential", label: dict.nav.homes, key: "residential" },
    { href: "/annonser?group=commercial", label: dict.nav.commercial, key: "commercial" },
    { href: "/#hur-det-fungerar", label: dict.nav.how, key: "how" },
  ];

  const initials = (user?.name || "")
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");

  async function signOut() {
    setSigningOut(true);
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/");
    router.refresh();
    setSigningOut(false);
  }

  return (
    <header className="sticky top-0 z-30 bg-surface-container-lowest border-b border-outline-variant">
      <div className="max-w-7xl mx-auto px-4 md:px-6 h-14 md:h-16 flex items-center justify-between gap-3">
        <Link href="/" className="flex items-center gap-2.5 shrink-0" aria-label="HyrDirekt.se – startsida">
          <Logo size={28} />
          <span className="font-headline text-title-lg text-on-surface tracking-tight">HyrDirekt.se</span>
        </Link>

        <nav aria-label={lang === "sv" ? "Huvudmeny" : "Main menu"} className="hidden md:flex items-center gap-8">
          {links.map((link) => (
            <Link
              key={link.key}
              href={link.href}
              className={`font-label text-label-lg transition-colors duration-state-change hover:text-primary ${
                pathname.startsWith(link.href.split("?")[0]) && link.key !== "how"
                  ? "text-primary"
                  : "text-on-surface-variant"
              }`}
            >
              {link.label}
            </Link>
          ))}
          {user ? (
            <Link
              href="/mina-annonser"
              className={`font-label text-label-lg transition-colors hover:text-primary ${
                pathname.startsWith("/mina-annonser") ? "text-primary" : "text-on-surface-variant"
              }`}
            >
              {dict.nav.dashboard}
            </Link>
          ) : null}
        </nav>

        <div className="flex items-center gap-2 md:gap-3 shrink-0">
          <LanguageToggle lang={lang} />

          {user ? (
            <>
              <Link
                href="/skapa-annons"
                className="hidden sm:inline-flex items-center justify-center gap-1.5 px-3 md:px-4 py-2 rounded bg-secondary text-on-secondary font-label text-label-lg hover:opacity-90 transition-opacity duration-state-change"
              >
                {dict.nav.create}
              </Link>
              <div className="hidden sm:flex items-center gap-1">
                <Link
                  href="/mina-annonser"
                  className="inline-flex items-center gap-2 pl-1 pr-2 py-1 rounded-full border border-outline-variant bg-surface-container-lowest hover:bg-surface-container-low"
                  title={user.company || user.name}
                >
                  <span className="w-7 h-7 rounded-full bg-primary text-on-primary font-label text-label-md flex items-center justify-center">
                    {initials || "HD"}
                  </span>
                  <span className="font-label text-label-lg text-on-surface max-w-[110px] truncate hidden lg:inline">
                    {user.name.split(" ")[0]}
                  </span>
                  <span className="material-symbols-outlined text-on-surface-variant text-[18px]" aria-hidden="true">
                    expand_more
                  </span>
                </Link>
                <button
                  type="button"
                  onClick={signOut}
                  disabled={signingOut}
                  className="p-2 rounded text-on-surface-variant hover:text-primary hover:bg-surface-container-low"
                  aria-label={dict.nav.logout}
                  title={dict.nav.logout}
                >
                  <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                    logout
                  </span>
                </button>
              </div>
            </>
          ) : (
            <>
              <Link
                href="/logga-in"
                className="hidden sm:inline-flex items-center px-3 py-2 rounded font-label text-label-lg text-on-surface hover:bg-surface-container-low transition-colors duration-state-change"
              >
                {dict.nav.login}
              </Link>
              <Link
                href="/skapa-annons"
                className="hidden sm:inline-flex items-center justify-center gap-1.5 px-3 md:px-4 py-2 rounded bg-secondary text-on-secondary font-label text-label-lg hover:opacity-90 transition-opacity duration-state-change"
              >
                {dict.nav.create}
              </Link>
            </>
          )}

          <button
            type="button"
            onClick={() => setMenuOpen((open) => !open)}
            aria-label={lang === "sv" ? "Öppna meny" : "Open menu"}
            aria-expanded={menuOpen}
            className="md:hidden w-10 h-10 flex items-center justify-center rounded text-on-surface hover:bg-surface-container-low"
          >
            <span className="material-symbols-outlined text-[22px]" aria-hidden="true">
              {menuOpen ? "close" : "menu"}
            </span>
          </button>
        </div>
      </div>

      {menuOpen ? (
        <div className="md:hidden border-t border-outline-variant bg-surface-container-lowest animate-fade-in-up">
          <nav aria-label={lang === "sv" ? "Mobilmeny" : "Mobile menu"} className="px-4 py-3 flex flex-col">
            {links.map((link) => (
              <Link
                key={link.key}
                href={link.href}
                onClick={() => setMenuOpen(false)}
                className="min-h-[44px] flex items-center font-label text-label-lg text-on-surface border-b border-outline-variant/60"
              >
                {link.label}
              </Link>
            ))}
            <Link
              href="/annonser"
              onClick={() => setMenuOpen(false)}
              className="min-h-[44px] flex items-center font-label text-label-lg text-on-surface border-b border-outline-variant/60"
            >
              {dict.nav.all}
            </Link>
            {user ? (
              <>
                <Link
                  href="/mina-annonser"
                  onClick={() => setMenuOpen(false)}
                  className="min-h-[44px] flex items-center font-label text-label-lg text-on-surface border-b border-outline-variant/60"
                >
                  {dict.nav.dashboard}
                </Link>
                <button
                  type="button"
                  onClick={signOut}
                  className="min-h-[44px] flex items-center font-label text-label-lg text-on-surface text-left"
                >
                  {dict.nav.logout}
                </button>
              </>
            ) : (
              <Link
                href="/logga-in"
                onClick={() => setMenuOpen(false)}
                className="min-h-[44px] flex items-center font-label text-label-lg text-on-surface"
              >
                {dict.nav.login}
              </Link>
            )}
            <Link
              href="/skapa-annons"
              onClick={() => setMenuOpen(false)}
              className="mt-2 min-h-[44px] flex items-center justify-center rounded bg-secondary text-on-secondary font-label text-label-lg"
            >
              {dict.nav.create}
            </Link>
          </nav>
        </div>
      ) : null}
    </header>
  );
}
