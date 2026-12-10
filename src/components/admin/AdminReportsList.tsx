"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { reportReasonLabel } from "@/lib/categories";
import { formatDate } from "@/lib/format";
import { getDict } from "@/lib/i18n";
import type { Lang, Report } from "@/types";

const STATUS_STYLES: Record<Report["status"], string> = {
  OPEN: "bg-secondary-container text-on-secondary-container",
  DISMISSED: "bg-surface-container text-on-surface-variant",
  ACTIONED: "bg-success-container text-on-success-container",
};

export function AdminReportsList({ reports, lang }: { reports: Report[]; lang: Lang }) {
  const dict = getDict(lang);
  const router = useRouter();
  const [busyId, setBusyId] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function run(id: number, action: "dismiss" | "actioned" | "remove-listing") {
    if (action === "remove-listing" && !window.confirm("Dölj annonsen och stäng alla öppna rapporter?")) {
      return;
    }
    setBusyId(id);
    setError(null);
    try {
      const res = await fetch(`/api/admin/reports/${id}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action }),
      });
      if (!res.ok) {
        const json = (await res.json().catch(() => ({}))) as { error?: string };
        setError(json.error ?? "Åtgärden misslyckades.");
        return;
      }
      router.refresh();
    } catch {
      setError("Nätverksfel. Försök igen.");
    } finally {
      setBusyId(null);
    }
  }

  if (reports.length === 0) {
    return (
      <div className="bg-surface-container-lowest border border-outline-variant rounded-md p-8 text-center flex flex-col items-center gap-2">
        <span className="material-symbols-outlined text-success text-[32px]" aria-hidden="true">
          check_circle
        </span>
        <p className="font-body text-body-md text-on-surface-variant">Inga rapporter i denna vy.</p>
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

      {reports.map((report) => {
        const listing = report.listing;
        const busy = busyId === report.id;
        return (
          <article
            key={report.id}
            className="bg-surface-container-lowest border border-outline-variant rounded-md p-4 flex flex-col gap-3"
          >
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div className="flex flex-col gap-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className={`px-2 py-0.5 rounded-full font-label text-label-sm ${STATUS_STYLES[report.status]}`}>
                    {report.status === "OPEN" ? "Öppen" : report.status === "DISMISSED" ? "Avvisad" : "Åtgärdad"}
                  </span>
                  <span className="px-2 py-0.5 rounded-full bg-error-container text-on-error-container font-label text-label-sm">
                    {reportReasonLabel(report.reason, lang)}
                  </span>
                  <span className="font-body text-label-sm text-on-surface-variant tabular-nums">
                    #{report.id} • {formatDate(report.createdAt)}
                  </span>
                </div>
                {listing ? (
                  <Link
                    href={`/annons/${listing.slug}`}
                    className="font-headline text-title-md text-on-surface hover:text-primary truncate"
                  >
                    {listing.title}
                  </Link>
                ) : (
                  <span className="font-body text-label-md text-on-surface-variant">Annonsen är borttagen</span>
                )}
                {listing ? (
                  <span className="font-body text-label-sm text-on-surface-variant">
                    {listing.district ? `${listing.district}, ` : ""}
                    {listing.city} • {listing.contactName}
                  </span>
                ) : null}
              </div>
              <Link
                href={listing ? `/admin/annonser?q=${encodeURIComponent(listing.slug)}` : "/admin/annonser"}
                className="font-label text-label-md text-primary hover:underline shrink-0"
              >
                Granska annons
              </Link>
            </div>

            <p className="font-body text-body-md text-on-surface bg-surface-container-low rounded p-3">
              {report.message}
            </p>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="font-body text-label-sm text-on-surface-variant">
                Anmälare: {report.reporterEmail ?? "anonym"}
              </span>
              {report.status === "OPEN" ? (
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => run(report.id, "dismiss")}
                    disabled={busy}
                    className="min-h-[36px] px-3 rounded border border-outline-variant font-label text-label-md text-on-surface hover:bg-surface-container-low disabled:opacity-60"
                  >
                    Avvisa
                  </button>
                  <button
                    type="button"
                    onClick={() => run(report.id, "actioned")}
                    disabled={busy}
                    className="min-h-[36px] px-3 rounded bg-primary text-on-primary font-label text-label-md disabled:opacity-60"
                  >
                    Markera åtgärdad
                  </button>
                  <button
                    type="button"
                    onClick={() => run(report.id, "remove-listing")}
                    disabled={busy}
                    className="min-h-[36px] px-3 rounded bg-error text-on-error font-label text-label-md disabled:opacity-60"
                  >
                    {dict.common.delete} / dölj annons
                  </button>
                </div>
              ) : (
                <span className="font-body text-label-sm text-on-surface-variant tabular-nums">
                  Stängd {formatDate(report.resolvedAt)}
                </span>
              )}
            </div>
          </article>
        );
      })}
    </div>
  );
}
