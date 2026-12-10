"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { formatDate, formatNumber, statusLabel } from "@/lib/format";
import type { Lang, Listing } from "@/types";

type Action =
  | "approve"
  | "hide"
  | "delete"
  | "mark-rented"
  | "feature"
  | "unfeature"
  | "expire";

const STATUS_STYLES: Record<Listing["status"], string> = {
  ACTIVE: "bg-success-container text-on-success-container",
  PENDING: "bg-secondary-container text-on-secondary-container",
  RENTED: "bg-surface-container text-on-surface-variant",
  HIDDEN: "bg-error-container text-on-error-container",
  EXPIRED: "bg-surface-container text-on-surface-variant",
  DRAFT: "bg-surface-container text-on-surface-variant",
};

export function AdminListingsTable({ listings, lang }: { listings: Listing[]; lang: Lang }) {
  const router = useRouter();
  const [busyId, setBusyId] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function run(id: number, action: Action) {
    if (action === "delete" && !window.confirm("Radera annonsen permanent? Detta kan inte ångras.")) {
      return;
    }
    setBusyId(id);
    setError(null);
    try {
      const res = await fetch(`/api/admin/listings/${id}`, {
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

  if (listings.length === 0) {
    return (
      <div className="bg-surface-container-lowest border border-outline-variant rounded-md p-8 text-center">
        <p className="font-body text-body-md text-on-surface-variant">Inga annonser matchar filtret.</p>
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

      <div className="bg-surface-container-lowest border border-outline-variant rounded-md overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[880px] text-left">
            <thead className="bg-surface-container-low border-b border-outline-variant">
              <tr className="font-label text-label-sm uppercase tracking-wide text-on-surface-variant">
                <th scope="col" className="px-4 py-3">Annons</th>
                <th scope="col" className="px-4 py-3">Kategori</th>
                <th scope="col" className="px-4 py-3 text-right">Hyra</th>
                <th scope="col" className="px-4 py-3">Status</th>
                <th scope="col" className="px-4 py-3 text-right">Visn.</th>
                <th scope="col" className="px-4 py-3">Skapad</th>
                <th scope="col" className="px-4 py-3 text-right">Åtgärder</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant">
              {listings.map((listing) => {
                const cover = listing.images[0];
                const busy = busyId === listing.id;
                return (
                  <tr key={listing.id} className="align-middle hover:bg-surface-container-low/60">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="relative w-12 h-10 rounded overflow-hidden bg-surface-container-low shrink-0">
                          {cover ? (
                            <Image src={cover.url} alt="" fill sizes="48px" className="object-cover" />
                          ) : null}
                        </span>
                        <div className="flex flex-col min-w-0">
                          <Link
                            href={`/annons/${listing.slug}`}
                            className="font-label text-label-md text-on-surface truncate max-w-[240px] hover:text-primary"
                          >
                            {listing.title}
                          </Link>
                          <span className="font-body text-label-sm text-on-surface-variant">
                            {listing.district ? `${listing.district}, ` : ""}
                            {listing.city} • #{listing.id}
                          </span>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 font-body text-label-md text-on-surface-variant capitalize">
                      {listing.category.replaceAll("-", " ")}
                    </td>
                    <td className="px-4 py-3 font-label text-label-md text-on-surface text-right tabular-nums">
                      {formatNumber(listing.rent)}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-col gap-1 items-start">
                        <span className={`px-2 py-0.5 rounded-full font-label text-label-sm ${STATUS_STYLES[listing.status]}`}>
                          {statusLabel(listing.status, lang)}
                        </span>
                        {listing.featured ? (
                          <span className="px-2 py-0.5 rounded-full bg-secondary text-on-secondary font-label text-label-sm">
                            Utvald
                          </span>
                        ) : null}
                      </div>
                    </td>
                    <td className="px-4 py-3 font-body text-label-md text-on-surface-variant text-right tabular-nums">
                      {formatNumber(listing.views)}
                    </td>
                    <td className="px-4 py-3 font-body text-label-sm text-on-surface-variant tabular-nums">
                      {formatDate(listing.createdAt)}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-1.5">
                        {listing.status !== "ACTIVE" ? (
                          <button
                            type="button"
                            onClick={() => run(listing.id, "approve")}
                            disabled={busy}
                            className="px-2.5 py-1.5 rounded bg-success text-on-success font-label text-label-sm disabled:opacity-60"
                          >
                            Publicera
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => run(listing.id, "hide")}
                            disabled={busy}
                            className="px-2.5 py-1.5 rounded border border-outline-variant text-on-surface font-label text-label-sm hover:bg-surface-container-low disabled:opacity-60"
                          >
                            Dölj
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => run(listing.id, listing.featured ? "unfeature" : "feature")}
                          disabled={busy}
                          className="px-2.5 py-1.5 rounded border border-outline-variant text-on-surface font-label text-label-sm hover:bg-surface-container-low disabled:opacity-60"
                        >
                          {listing.featured ? "Ta bort utvald" : "Utvald"}
                        </button>
                        <button
                          type="button"
                          onClick={() => run(listing.id, "delete")}
                          disabled={busy}
                          aria-label="Radera"
                          className="px-2 py-1.5 rounded border border-outline-variant text-on-surface-variant hover:text-error hover:border-error disabled:opacity-60"
                        >
                          <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                            delete
                          </span>
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
