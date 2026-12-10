import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getLang, getSessionLandlord } from "@/lib/auth";
import { formatNumber } from "@/lib/format";
import { getDict } from "@/lib/i18n";
import { getLandlordListings, getListingStats } from "@/lib/queries";
import { buildMetadata } from "@/lib/seo";
import { DashboardList } from "@/components/DashboardList";

export async function generateMetadata(): Promise<Metadata> {
  const lang = await getLang();
  return buildMetadata({
    lang,
    title: lang === "sv" ? "Mina annonser | HyrDirekt.se" : "My listings | HyrDirekt.se",
    description:
      lang === "sv"
        ? "Hantera dina annonser, följ visningar och uppdatera status på HyrDirekt.se."
        : "Manage your listings, track views and update status on HyrDirekt.se.",
    path: "/mina-annonser",
    noindex: true,
  });
}

export default async function DashboardPage() {
  const landlord = await getSessionLandlord();
  if (!landlord) redirect("/logga-in?next=/mina-annonser");

  const lang = await getLang();
  const dict = getDict(lang);
  const listings = getLandlordListings(landlord.id);
  const stats = getListingStats(landlord.id);

  return (
    <div className="max-w-7xl mx-auto px-4 md:px-6 py-6 md:py-10 flex flex-col gap-6">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-3">
        <div className="flex flex-col gap-1">
          <h1 className="font-headline text-headline-lg text-on-surface">{dict.dashboard.title}</h1>
          <p className="font-body text-body-md text-on-surface-variant">
            {lang === "sv" ? `Inloggad som ${landlord.name}. ` : `Signed in as ${landlord.name}. `}
            {dict.dashboard.subtitle}
          </p>
        </div>
        <Link
          href="/skapa-annons"
          className="shrink-0 inline-flex items-center gap-1.5 px-4 py-2.5 rounded bg-secondary text-on-secondary font-label text-label-lg"
        >
          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
            add_circle
          </span>
          {dict.nav.createShort}
        </Link>
      </header>

      <dl className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {[
          { label: dict.dashboard.active, value: formatNumber(stats.active), icon: "home_work" },
          { label: dict.dashboard.views, value: formatNumber(stats.views), icon: "visibility" },
          { label: dict.dashboard.reveals, value: formatNumber(stats.reveals), icon: "call" },
        ].map((stat) => (
          <div
            key={stat.label}
            className="bg-surface-container-lowest border border-outline-variant rounded-md p-4 flex items-center gap-3"
          >
            <span className="w-10 h-10 rounded-full bg-primary-container text-primary flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                {stat.icon}
              </span>
            </span>
            <div className="flex flex-col">
              <dt className="font-body text-label-md text-on-surface-variant">{stat.label}</dt>
              <dd className="font-headline text-headline-md text-on-surface tabular-nums">{stat.value}</dd>
            </div>
          </div>
        ))}
      </dl>

      <DashboardList listings={listings} lang={lang} />
    </div>
  );
}
