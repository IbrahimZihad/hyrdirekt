"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const ITEMS = [
  { href: "/admin", label: "Översikt", icon: "dashboard" },
  { href: "/admin/annonser", label: "Annonser", icon: "home_work" },
  { href: "/admin/rapporter", label: "Rapporter", icon: "flag" },
  { href: "/admin/installningar", label: "Inställningar", icon: "settings" },
];

export function AdminNav({ openReports }: { openReports: number }) {
  const pathname = usePathname();

  return (
    <nav aria-label="Adminmeny" className="flex flex-col gap-0.5 px-2">
      {ITEMS.map((item) => {
        const active =
          item.href === "/admin"
            ? pathname === "/admin"
            : pathname.startsWith(item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            className={`flex items-center gap-2.5 px-3 py-2.5 rounded font-label text-label-lg transition-colors ${
              active
                ? "bg-primary text-on-primary"
                : "text-on-dark-slate-muted hover:bg-dark-slate-container hover:text-on-dark-slate"
            }`}
          >
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
              {item.icon}
            </span>
            <span className="flex-1">{item.label}</span>
            {item.href === "/admin/rapporter" && openReports > 0 ? (
              <span className="px-1.5 py-0.5 rounded-full bg-error text-on-error font-label text-label-sm tabular-nums">
                {openReports}
              </span>
            ) : null}
          </Link>
        );
      })}
      <Link
        href="/"
        className="flex items-center gap-2.5 px-3 py-2.5 rounded font-label text-label-lg text-on-dark-slate-muted hover:bg-dark-slate-container hover:text-on-dark-slate mt-2 border-t border-dark-slate-container pt-3"
      >
        <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
          open_in_new
        </span>
        Till publika sajten
      </Link>
    </nav>
  );
}
