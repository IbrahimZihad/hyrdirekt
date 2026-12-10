"use client";

import { useState } from "react";
import { getDict } from "@/lib/i18n";
import { whatsappLink } from "@/lib/format";
import type { Lang, Listing } from "@/types";

interface Revealed {
  phone: string;
  email: string;
  whatsapp: string;
}

export function ContactReveal({
  listing,
  lang,
  compact = false,
}: {
  listing: Pick<Listing, "id" | "contactName" | "landlord" | "contactMethod" | "title">;
  lang: Lang;
  compact?: boolean;
}) {
  const dict = getDict(lang);
  const [data, setData] = useState<Revealed | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function reveal() {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/listings/${listing.id}/reveal`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
      });
      if (res.status === 429) {
        setError(
          lang === "sv"
            ? "För många försök. Vänta en stund och försök igen."
            : "Too many attempts. Please wait a moment and try again.",
        );
        return;
      }
      if (!res.ok) throw new Error("failed");
      const json = (await res.json()) as Revealed;
      setData(json);
    } catch {
      setError(
        lang === "sv"
          ? "Kunde inte hämta kontaktuppgifterna. Försök igen."
          : "Could not fetch contact details. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  }

  if (data) {
    return (
      <div id="revealed-contact" className="bg-surface-container-low border border-outline-variant rounded-md p-4 flex flex-col gap-2.5">
        <p className="font-label text-label-sm text-success flex items-center gap-1">
          <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
            verified
          </span>
          {dict.listing.contactRevealed}
        </p>
        <a
          href={`tel:${data.phone.replace(/\s/g, "")}`}
          className="flex items-center justify-between px-3 py-2 rounded bg-surface-container-lowest border border-outline-variant hover:border-primary"
        >
          <span className="flex items-center gap-2 font-label text-label-lg text-on-surface tabular-nums">
            <span className="material-symbols-outlined text-primary text-[18px]" aria-hidden="true">
              phone
            </span>
            <span>{data.phone}</span>
          </span>
          <span className="font-label text-label-md text-primary">{dict.listing.call}</span>
        </a>
        <a
          href={data.whatsapp}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-between px-3 py-2 rounded bg-success-container text-on-success-container hover:opacity-90"
        >
          <span className="flex items-center gap-2 font-label text-label-lg">
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              chat
            </span>
            <span>{dict.listing.whatsapp}</span>
          </span>
          <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
            open_in_new
          </span>
        </a>
        <a
          href={`mailto:${data.email}?subject=${encodeURIComponent(`${listing.title} – HyrDirekt.se`)}`}
          className="flex items-center gap-2 px-3 py-2 rounded bg-surface-container-lowest border border-outline-variant font-body text-body-md text-on-surface hover:border-primary break-all"
        >
          <span className="material-symbols-outlined text-primary text-[18px]" aria-hidden="true">
            mail
          </span>
          <span>{data.email}</span>
        </a>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-2">
      <button
        type="button"
        onClick={reveal}
        disabled={loading}
        className={`w-full inline-flex items-center justify-center gap-2 px-5 rounded bg-primary text-on-primary font-label text-label-lg hover:bg-primary-40 transition-colors duration-state-change disabled:opacity-70 ${
          compact ? "min-h-[44px] py-2" : "py-3"
        }`}
      >
        <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
          {loading ? "hourglass_top" : "call"}
        </span>
        <span>{loading ? dict.common.loading : compact ? dict.listing.contactButton : `${dict.listing.contactButton}`}</span>
      </button>
      {!compact ? (
        <p className="font-body text-label-sm text-on-surface-variant text-center">
          {dict.listing.contactHiddenHint}
        </p>
      ) : null}
      {error ? (
        <p role="alert" className="font-body text-label-md text-error">
          {error}
        </p>
      ) : null}
    </div>
  );
}

export function WhatsappFallback({ phone }: { phone: string }) {
  return <a href={whatsappLink(phone)}>WhatsApp</a>;
}
