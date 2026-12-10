"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { daysLeft, formatDate, formatNumber, statusLabel } from "@/lib/format";
import { getDict } from "@/lib/i18n";
import type { Lang, Listing } from "@/types";

function statusClasses(status: Listing["status"]): string {
  switch (status) {
    case "ACTIVE":
      return "bg-success-container text-on-success-container";
    case "PENDING":
      return "bg-secondary-container text-on-secondary-container";
    case "RENTED":
      return "bg-surface-container text-on-surface-variant";
    case "HIDDEN":
      return "bg-error-container text-on-error-container";
    default:
      return "bg-surface-container text-on-surface-variant";
  }
}

export function DashboardList({ listings, lang }: { listings: Listing[]; lang: Lang }) {
  const dict = getDict(lang);
  const router = useRouter();
  const [busyId, setBusyId] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function runAction(id: number, action: "rented" | "active" | "renew" | "hide") {
    setBusyId(id);
    setError(null);
    try {
      const res = await fetch(`/api/listings/${id}/status`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action }),
      });
      if (!res.ok) {
        const json = (await res.json().catch(() => ({}))) as { error?: string };
        setError(json.error ?? (lang === "sv" ? "Åtgärden misslyckades." : "The action failed."));
        return;
      }
      router.refresh();
    } catch {
      setError(lang === "sv" ? "Nätverksfel. Försök igen." : "Network error. Please try again.");
    } finally {
      setBusyId(null);
    }
  }

  async function remove(id: number) {
    if (!window.confirm(dict.dashboard.confirmDelete)) return;
    setBusyId(id);
    setError(null);
    try {
      const res = await fetch(`/api/listings/${id}`, { method: "DELETE" });
      if (!res.ok) {
        const json = (await res.json().catch(() => ({}))) as { error?: string };
        setError(json.error ?? (lang === "sv" ? "Kunde inte radera annonsen." : "Could not delete the listing."));
        return;
      }
      router.refresh();
    } catch {
      setError(lang === "sv" ? "Nätverksfel. Försök igen." : "Network error. Please try again.");
    } finally {
      setBusyId(null);
    }
  }

  if (listings.length === 0) {
    return (
      <div className="bg-surface-container-lowest border border-outline-variant rounded-md p-8 flex flex-col items-center text-center gap-3">
        <span className="material-symbols-outlined text-primary text-[40px]" aria-hidden="true">
          add_home
        </span>
        <p className="font-headline text-title-lg text-on-surface">{dict.dashboard.noListings}</p>
        <Link
          href="/skapa-annons"
          className="mt-1 px-4 py-2 rounded bg-secondary text-on-secondary font-label text-label-lg"
        >
          {dict.dashboard.noListingsCta}
        </Link>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      {error ? (
        <p role="alert" className="rounded border border-error-container bg-error-container/50 px-3 py-2 font-body text-label-md text-on-error-container">
          {error}
        </p>
      ) : null}

      <ul className="flex flex-col gap-3">
        {listings.map((listing) => {
          const cover = listing.images[0];
          const remaining = daysLeft(listing.expiresAt);
          return (
            <li
              key={listing.id}
              className="bg-surface-container-lowest border border-outline-variant rounded-md p-3 md:p-4 flex flex-col md:flex-row md:items-center gap-4"
            >
              <Link
                href={`/annons/${listing.slug}`}
                className="relative w-full md:w-32 h-40 md:h-24 rounded overflow-hidden bg-surface-container-low shrink-0"
              >
                {cover ? (
                  <Image src={cover.url} alt={cover.alt} fill sizes="(max-width: 768px) 100vw, 128px" className="object-cover" />
                ) : (
                  <span className="w-full h-full flex items-center justify-center text-on-surface-variant">
                    <span className="material-symbols-outlined" aria-hidden="true">
                      home_work
                    </span>
                  </span>
                )}
              </Link>

              <div className="flex flex-col gap-1.5 flex-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className={`px-2 py-0.5 rounded-full font-label text-label-sm ${statusClasses(listing.status)}`}>
                    {statusLabel(listing.status, lang)}
                  </span>
                  {listing.featured ? (
                    <span className="px-2 py-0.5 rounded-full bg-secondary text-on-secondary font-label text-label-sm">
                      {dict.common.featured}
                    </span>
                  ) : null}
                  {listing.status === "ACTIVE" && remaining > 0 ? (
                    <span className="font-body text-label-sm text-on-surface-variant tabular-nums">
                      {remaining} {dict.dashboard.daysLeft}
                    </span>
                  ) : null}
                </div>
                <Link
                  href={`/annons/${listing.slug}`}
                  className="font-headline text-title-md text-on-surface truncate hover:text-primary"
                >
                  {listing.title}
                </Link>
                <p className="font-body text-label-md text-on-surface-variant">
                  {listing.district ? `${listing.district}, ` : ""}
                  {listing.city} • {formatDate(listing.publishedAt || listing.createdAt)}
                </p>
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 font-body text-label-md text-on-surface-variant tabular-nums">
                  <span className="font-label text-on-surface">{formatNumber(listing.rent)} kr/mån</span>
                  <span>
                    {listing.views} {lang === "sv" ? "visningar" : "views"}
                  </span>
                  <span>
                    {listing.contactReveals} {lang === "sv" ? "kontaktvisningar" : "contact reveals"}
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 md:justify-end shrink-0">
                <Link
                  href={`/mina-annonser/${listing.id}/redigera`}
                  className="min-h-[40px] inline-flex items-center gap-1.5 px-3 rounded border border-outline-variant font-label text-label-md text-on-surface hover:bg-surface-container-low"
                >
                  <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                    edit
                  </span>
                  {dict.common.edit}
                </Link>

                {listing.status === "ACTIVE" ? (
                  <button
                    type="button"
                    onClick={() => runAction(listing.id, "rented")}
                    disabled={busyId === listing.id}
                    className="min-h-[40px] inline-flex items-center gap-1.5 px-3 rounded bg-primary text-on-primary font-label text-label-md disabled:opacity-60"
                  >
                    {dict.dashboard.markRented}
                  </button>
                ) : listing.status === "RENTED" ? (
                  <button
                    type="button"
                    onClick={() => runAction(listing.id, "renew")}
                    disabled={busyId === listing.id}
                    className="min-h-[40px] inline-flex items-center gap-1.5 px-3 rounded bg-primary text-on-primary font-label text-label-md disabled:opacity-60"
                  >
                    {dict.dashboard.reactivate}
                  </button>
                ) : listing.status === "HIDDEN" || listing.status === "EXPIRED" ? (
                  <button
                    type="button"
                    onClick={() => runAction(listing.id, "renew")}
                    disabled={busyId === listing.id}
                    className="min-h-[40px] inline-flex items-center gap-1.5 px-3 rounded bg-primary text-on-primary font-label text-label-md disabled:opacity-60"
                  >
                    {dict.dashboard.renew}
                  </button>
                ) : null}

                <button
                  type="button"
                  onClick={() => remove(listing.id)}
                  disabled={busyId === listing.id}
                  aria-label={dict.common.delete}
                  className="min-h-[40px] w-10 inline-flex items-center justify-center rounded border border-outline-variant text-on-surface-variant hover:text-error hover:border-error disabled:opacity-60"
                >
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                    delete
                  </span>
                </button>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
