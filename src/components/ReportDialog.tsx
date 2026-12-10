"use client";

import { useState } from "react";
import { REPORT_REASONS } from "@/lib/categories";
import { getDict } from "@/lib/i18n";
import type { Lang } from "@/types";

export function ReportDialog({ listingId, lang }: { listingId: number; lang: Lang }) {
  const dict = getDict(lang);
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState<string>(REPORT_REASONS[0].key);
  const [message, setMessage] = useState("");
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [error, setError] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setState("sending");
    setError(null);
    try {
      const res = await fetch(`/api/listings/${listingId}/report`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reason, message, reporterEmail: email }),
      });
      if (res.status === 429) {
        setError(lang === "sv" ? "För många anmälningar. Försök senare." : "Too many reports. Try again later.");
        setState("error");
        return;
      }
      if (!res.ok) {
        const json = await res.json().catch(() => null);
        setError(json?.error ?? (lang === "sv" ? "Kunde inte skicka anmälan." : "Could not submit report."));
        setState("error");
        return;
      }
      setState("sent");
    } catch {
      setError(lang === "sv" ? "Kunde inte skicka anmälan." : "Could not submit report.");
      setState("error");
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={() => {
          setOpen(true);
          setState("idle");
        }}
        className="inline-flex items-center gap-1.5 font-label text-label-md text-on-surface-variant hover:text-error"
      >
        <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
          flag
        </span>
        <span>{dict.listing.report}</span>
      </button>

      {open ? (
        <div className="fixed inset-0 z-50 bg-dark-slate/60 flex items-end sm:items-center justify-center p-0 sm:p-6">
          <button type="button" className="absolute inset-0" aria-label={dict.common.close} onClick={() => setOpen(false)} />
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="report-title"
            className="relative w-full sm:max-w-lg bg-surface-container-lowest rounded-t-xl sm:rounded-md border border-outline-variant shadow-xl p-5 sm:p-6 flex flex-col gap-4 animate-fade-in-up max-h-[92vh] overflow-y-auto"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex flex-col gap-1">
                <h2 id="report-title" className="font-headline text-title-lg text-on-surface">
                  {dict.listing.reportTitle}
                </h2>
                <p className="font-body text-body-md text-on-surface-variant">
                  {lang === "sv"
                    ? "Din anmälan granskas av våra moderatorer. Vi delar inte dina uppgifter med annonsören."
                    : "Your report is reviewed by our moderators. We do not share your details with the advertiser."}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="w-9 h-9 flex items-center justify-center rounded text-on-surface-variant hover:bg-surface-container-low"
                aria-label={dict.common.close}
              >
                <span className="material-symbols-outlined" aria-hidden="true">
                  close
                </span>
              </button>
            </div>

            {state === "sent" ? (
              <div className="flex flex-col gap-3 items-start py-2">
                <span className="material-symbols-outlined text-success text-[32px]" aria-hidden="true">
                  check_circle
                </span>
                <p className="font-body text-body-md text-on-surface">{dict.listing.reportSuccess}</p>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="px-4 py-2 rounded bg-primary text-on-primary font-label text-label-lg"
                >
                  {dict.common.close}
                </button>
              </div>
            ) : (
              <form onSubmit={submit} className="flex flex-col gap-4">
                <label className="flex flex-col gap-1.5">
                  <span className="font-label text-label-md text-on-surface">{dict.listing.reportReason}</span>
                  <select
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                    className="min-h-[44px] rounded border-outline-variant bg-surface font-body text-body-md focus:border-primary focus:ring-primary"
                  >
                    {REPORT_REASONS.map((r) => (
                      <option key={r.key} value={r.key}>
                        {r[lang]}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="flex flex-col gap-1.5">
                  <span className="font-label text-label-md text-on-surface">{dict.listing.reportMessage}</span>
                  <textarea
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    required
                    minLength={8}
                    rows={4}
                    className="rounded border-outline-variant bg-surface font-body text-body-md focus:border-primary focus:ring-primary"
                  />
                </label>
                <label className="flex flex-col gap-1.5">
                  <span className="font-label text-label-md text-on-surface">{dict.listing.reportEmail}</span>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="namn@exempel.se"
                    className="min-h-[44px] rounded border-outline-variant bg-surface font-body text-body-md focus:border-primary focus:ring-primary"
                  />
                </label>
                {error ? (
                  <p role="alert" className="font-body text-label-md text-error">
                    {error}
                  </p>
                ) : null}
                <button
                  type="submit"
                  disabled={state === "sending"}
                  className="min-h-[44px] rounded bg-primary text-on-primary font-label text-label-lg disabled:opacity-70"
                >
                  {state === "sending" ? dict.common.loading : dict.listing.reportSubmit}
                </button>
              </form>
            )}
          </div>
        </div>
      ) : null}
    </>
  );
}
