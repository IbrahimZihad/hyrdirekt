"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { getDict } from "@/lib/i18n";
import type { Lang } from "@/types";

export function MobileBottomNav({ lang }: { lang: Lang }) {
  const dict = getDict(lang);
  const pathname = usePathname();

  const hidden =
    pathname.startsWith("/admin") ||
    pathname.startsWith("/logga-in") ||
    pathname.startsWith("/registrera") ||
    pathname.startsWith("/glomt-losenord") ||
    pathname.startsWith("/aterstall-losenord") ||
    pathname.startsWith("/skapa-annons") ||
    pathname.startsWith("/mina-annonser") ||
    /^\/annons\/[^/]+$/.test(pathname);

  if (hidden) return null;

  const tabs = [
    {
      href: "/annonser",
      icon: "search",
      label: lang === "sv" ? "Sök" : "Search",
      active: pathname.startsWith("/annonser"),
    },
    {
      href: "/annonser?view=map",
      icon: "map",
      label: lang === "sv" ? "Karta" : "Map",
      active: false,
    },
    {
      href: "/skapa-annons",
      icon: "add_circle",
      label: lang === "sv" ? "+ Annons" : "+ Listing",
      active: pathname.startsWith("/skapa-annons"),
      accent: true,
    },
    {
      href: "/mina-annonser",
      icon: "person",
      label: lang === "sv" ? "Mina sidor" : "My pages",
      active: pathname.startsWith("/mina-annonser"),
    },
  ];

  return (
    <nav
      aria-label={lang === "sv" ? "Mobilnavigering" : "Mobile navigation"}
      className="md:hidden fixed bottom-0 left-0 right-0 z-40 h-14 bg-surface-container-lowest border-t border-outline-variant grid grid-cols-4 pb-[env(safe-area-inset-bottom)]"
    >
      {tabs.map((tab) => (
        <Link
          key={tab.label}
          href={tab.href}
          className={`flex flex-col items-center justify-center gap-0.5 min-h-[44px] ${
            tab.active ? "text-primary" : tab.accent ? "text-secondary" : "text-on-surface-variant"
          }`}
        >
          <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
            {tab.icon}
          </span>
          <span className={`font-label text-label-sm ${tab.accent ? "text-on-surface font-semibold" : ""}`}>
            {tab.label}
          </span>
        </Link>
      ))}
    </nav>
  );
}
