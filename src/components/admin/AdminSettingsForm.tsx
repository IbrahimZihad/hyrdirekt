"use client";

import { useState } from "react";
import type { SiteSettings } from "@/types";

export function AdminSettingsForm({ initial }: { initial: SiteSettings }) {
  const [values, setValues] = useState<SiteSettings>(initial);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [fields, setFields] = useState<Record<string, string>>({});

  function update<K extends keyof SiteSettings>(key: K, value: SiteSettings[K]) {
    setValues((current) => ({ ...current, [key]: value }));
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setMessage(null);
    setError(null);
    setFields({});
    try {
      const res = await fetch("/api/admin/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      const json = (await res.json().catch(() => ({}))) as {
        error?: string;
        message?: string;
        fields?: Record<string, string>;
      };
      if (!res.ok) {
        setError(json.error ?? "Kunde inte spara inställningarna.");
        setFields(json.fields ?? {});
        return;
      }
      setMessage(json.message ?? "Inställningarna har sparats.");
    } catch {
      setError("Nätverksfel. Försök igen.");
    } finally {
      setLoading(false);
    }
  }

  const inputClass =
    "min-h-[44px] w-full rounded border-outline-variant bg-surface-container-lowest font-body text-body-md text-on-surface focus:border-primary focus:ring-primary";
  const labelClass = "font-label text-label-md text-on-surface";

  function fieldError(key: string) {
    return fields[key] ? (
      <span className="font-body text-label-sm text-error">{fields[key]}</span>
    ) : null;
  }

  return (
    <form onSubmit={submit} className="grid grid-cols-1 lg:grid-cols-3 gap-5 items-start">
      <div className="lg:col-span-2 flex flex-col gap-5">
        <section className="bg-surface-container-lowest border border-outline-variant rounded-md p-4 md:p-5 flex flex-col gap-4">
          <div className="flex flex-col gap-0.5">
            <h2 className="font-headline text-title-lg text-on-surface">Företagsuppgifter (NAP)</h2>
            <p className="font-body text-label-md text-on-surface-variant">
              Namn, adress och telefon används i sidfot, strukturerad data och på kontaktsidan.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="flex flex-col gap-1.5">
              <span className={labelClass}>Företagsnamn</span>
              <input
                type="text"
                value={values.businessName}
                onChange={(e) => update("businessName", e.target.value)}
                className={inputClass}
              />
              {fieldError("businessName")}
            </label>
            <label className="flex flex-col gap-1.5">
              <span className={labelClass}>Organisationsnummer</span>
              <input
                type="text"
                value={values.orgNumber}
                onChange={(e) => update("orgNumber", e.target.value)}
                className={inputClass}
              />
              {fieldError("orgNumber")}
            </label>
            <label className="flex flex-col gap-1.5 sm:col-span-2">
              <span className={labelClass}>Gatuadress</span>
              <input
                type="text"
                value={values.streetAddress}
                onChange={(e) => update("streetAddress", e.target.value)}
                className={inputClass}
              />
              {fieldError("streetAddress")}
            </label>
            <label className="flex flex-col gap-1.5">
              <span className={labelClass}>Postnummer</span>
              <input
                type="text"
                value={values.postalCode}
                onChange={(e) => update("postalCode", e.target.value)}
                className={inputClass}
              />
              {fieldError("postalCode")}
            </label>
            <label className="flex flex-col gap-1.5">
              <span className={labelClass}>Stad</span>
              <input
                type="text"
                value={values.city}
                onChange={(e) => update("city", e.target.value)}
                className={inputClass}
              />
              {fieldError("city")}
            </label>
            <label className="flex flex-col gap-1.5">
              <span className={labelClass}>Län</span>
              <input
                type="text"
                value={values.region}
                onChange={(e) => update("region", e.target.value)}
                className={inputClass}
              />
              {fieldError("region")}
            </label>
            <label className="flex flex-col gap-1.5">
              <span className={labelClass}>Land (ISO 2)</span>
              <input
                type="text"
                maxLength={2}
                value={values.country}
                onChange={(e) => update("country", e.target.value.toUpperCase())}
                className={inputClass}
              />
              {fieldError("country")}
            </label>
            <label className="flex flex-col gap-1.5">
              <span className={labelClass}>Supporttelefon</span>
              <input
                type="tel"
                value={values.supportPhone}
                onChange={(e) => update("supportPhone", e.target.value)}
                className={inputClass}
              />
              {fieldError("supportPhone")}
            </label>
            <label className="flex flex-col gap-1.5">
              <span className={labelClass}>Support-e-post</span>
              <input
                type="email"
                value={values.supportEmail}
                onChange={(e) => update("supportEmail", e.target.value)}
                className={inputClass}
              />
              {fieldError("supportEmail")}
            </label>
          </div>
        </section>

        <section className="bg-surface-container-lowest border border-outline-variant rounded-md p-4 md:p-5 flex flex-col gap-4">
          <div className="flex flex-col gap-0.5">
            <h2 className="font-headline text-title-lg text-on-surface">SEO & delning</h2>
            <p className="font-body text-label-md text-on-surface-variant">
              Standardtitel och metabeskrivning för startsidan samt reservbild för sociala medier.
            </p>
          </div>
          <label className="flex flex-col gap-1.5">
            <span className={labelClass}>Standardtitel</span>
            <input
              type="text"
              value={values.defaultTitle}
              onChange={(e) => update("defaultTitle", e.target.value)}
              className={inputClass}
            />
            <span className="font-body text-label-sm text-on-surface-variant tabular-nums">
              {values.defaultTitle.length}/200
            </span>
            {fieldError("defaultTitle")}
          </label>
          <label className="flex flex-col gap-1.5">
            <span className={labelClass}>Metabeskrivning</span>
            <textarea
              rows={3}
              value={values.defaultDescription}
              onChange={(e) => update("defaultDescription", e.target.value)}
              className="rounded border-outline-variant bg-surface-container-lowest font-body text-body-md text-on-surface focus:border-primary focus:ring-primary"
            />
            <span className="font-body text-label-sm text-on-surface-variant tabular-nums">
              {values.defaultDescription.length}/320
            </span>
            {fieldError("defaultDescription")}
          </label>
          <label className="flex flex-col gap-1.5">
            <span className={labelClass}>Standard OG-bild (sökväg eller URL)</span>
            <input
              type="text"
              value={values.defaultOgImage}
              onChange={(e) => update("defaultOgImage", e.target.value)}
              className={inputClass}
            />
            {fieldError("defaultOgImage")}
          </label>
        </section>

        {error ? (
          <p role="alert" className="rounded border border-error-container bg-error-container/50 px-3 py-2 font-body text-label-md text-on-error-container">
            {error}
          </p>
        ) : null}
        {message ? (
          <p role="status" className="rounded border border-success-container bg-success-container/40 px-3 py-2 font-body text-label-md text-on-success-container">
            {message}
          </p>
        ) : null}

        <div>
          <button
            type="submit"
            disabled={loading}
            className="min-h-[44px] px-5 rounded bg-primary text-on-primary font-label text-label-lg hover:bg-primary-40 disabled:opacity-60"
          >
            {loading ? "Sparar…" : "Spara inställningar"}
          </button>
        </div>
      </div>

      <aside className="flex flex-col gap-3 lg:sticky lg:top-6">
        <span className="font-label text-label-sm uppercase tracking-wide text-on-surface-variant">
          Förhandsgranskning
        </span>
        <div className="bg-surface-container-lowest border border-outline-variant rounded-md p-4 flex flex-col gap-1">
          <span className="font-body text-label-sm text-on-surface-variant">
            hyrdirekt.se › startsida
          </span>
          <span className="font-body text-body-lg text-primary line-clamp-2">
            {values.defaultTitle || "Standardtitel"}
          </span>
          <span className="font-body text-label-md text-on-surface-variant line-clamp-3">
            {values.defaultDescription || "Metabeskrivning"}
          </span>
        </div>
        <div className="bg-surface-container-lowest border border-outline-variant rounded-md p-4 flex flex-col gap-1.5">
          <span className="font-label text-label-lg text-on-surface">{values.businessName}</span>
          <span className="font-body text-label-md text-on-surface-variant">
            {values.streetAddress}
            <br />
            {values.postalCode} {values.city}
            <br />
            {values.region}, {values.country}
          </span>
          <span className="font-body text-label-md text-on-surface-variant tabular-nums">
            {values.supportPhone}
          </span>
          <span className="font-body text-label-md text-on-surface-variant">{values.supportEmail}</span>
        </div>
      </aside>
    </form>
  );
}
