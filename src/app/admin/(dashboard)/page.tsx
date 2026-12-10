import Link from "next/link";
import { getLang } from "@/lib/auth";
import { formatDate, formatNumber } from "@/lib/format";
import { getAdminListings, getAdminStats, getReports } from "@/lib/queries";
import { AdminListingsTable } from "@/components/admin/AdminListingsTable";

export default async function AdminOverviewPage() {
  const lang = await getLang();
  const stats = getAdminStats();
  const recent = getAdminListings(undefined, undefined).slice(0, 5);
  const reports = getReports().filter((r) => r.status === "OPEN").slice(0, 3);

  const cards = [
    { label: "Aktiva annonser", value: stats.active, icon: "home_work", href: "/admin/annonser?status=ACTIVE" },
    { label: "Nya idag", value: stats.newToday, icon: "add_circle", href: "/admin/annonser" },
    { label: "Hyresvärdar", value: stats.landlords, icon: "group", href: "/admin/annonser" },
    { label: "Öppna rapporter", value: stats.openReports, icon: "flag", href: "/admin/rapporter" },
  ];

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col gap-1">
        <h1 className="font-headline text-headline-lg text-on-surface">Översikt</h1>
        <p className="font-body text-body-md text-on-surface-variant">
          Moderera annonser, hantera rapporter och följ marknadsplatsens utveckling.
        </p>
      </header>

      <dl className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {cards.map((card) => (
          <Link
            key={card.label}
            href={card.href}
            className="bg-surface-container-lowest border border-outline-variant rounded-md p-4 flex flex-col gap-1 hover:border-primary"
          >
            <span className="flex items-center justify-between gap-2 text-on-surface-variant">
              <dt className="font-body text-label-md">{card.label}</dt>
              <span className="material-symbols-outlined text-[20px] text-primary" aria-hidden="true">
                {card.icon}
              </span>
            </span>
            <dd className="font-headline text-headline-md text-on-surface tabular-nums">
              {formatNumber(card.value)}
            </dd>
          </Link>
        ))}
      </dl>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 items-start">
        <section className="lg:col-span-2 flex flex-col gap-3">
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-headline text-title-lg text-on-surface">Senaste annonser</h2>
            <Link href="/admin/annonser" className="font-label text-label-md text-primary hover:underline">
              Visa alla
            </Link>
          </div>
          <AdminListingsTable listings={recent} lang={lang} />
        </section>

        <section className="flex flex-col gap-3">
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-headline text-title-lg text-on-surface">Öppna rapporter</h2>
            <Link href="/admin/rapporter" className="font-label text-label-md text-primary hover:underline">
              Alla
            </Link>
          </div>
          {reports.length === 0 ? (
            <div className="bg-surface-container-lowest border border-outline-variant rounded-md p-4">
              <p className="font-body text-label-md text-on-surface-variant">
                Inga öppna rapporter just nu.
              </p>
            </div>
          ) : (
            <ul className="flex flex-col gap-2">
              {reports.map((report) => (
                <li
                  key={report.id}
                  className="bg-surface-container-lowest border border-outline-variant rounded-md p-3 flex flex-col gap-1"
                >
                  <span className="font-label text-label-md text-on-surface truncate">
                    {report.listing?.title ?? `Annons #${report.listingId}`}
                  </span>
                  <span className="font-body text-label-sm text-on-surface-variant line-clamp-2">
                    {report.message}
                  </span>
                  <span className="font-body text-label-sm text-on-surface-variant tabular-nums">
                    {formatDate(report.createdAt)}
                  </span>
                </li>
              ))}
            </ul>
          )}

          <div className="bg-surface-container-lowest border border-outline-variant rounded-md p-4 flex flex-col gap-2">
            <h2 className="font-headline text-title-md text-on-surface">Snabbåtgärder</h2>
            <Link href="/admin/annonser?status=PENDING" className="font-label text-label-md text-primary hover:underline">
              Granska annonser som väntar
            </Link>
            <Link href="/admin/rapporter" className="font-label text-label-md text-primary hover:underline">
              Hantera rapporter
            </Link>
            <Link href="/admin/installningar" className="font-label text-label-md text-primary hover:underline">
              Uppdatera NAP & SEO
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}
