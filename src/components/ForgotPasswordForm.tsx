"use client";

import Link from "next/link";
import { useState } from "react";
import type { Lang } from "@/types";

export function ForgotPasswordForm({ lang }: { lang: Lang }) {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [devResetUrl, setDevResetUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setMessage(null);
    setDevResetUrl(null);
    try {
      const res = await fetch("/api/auth/forgot", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const json = (await res.json().catch(() => ({}))) as {
        message?: string;
        error?: string;
        devResetUrl?: string;
      };
      if (!res.ok) {
        setError(json.error ?? (lang === "sv" ? "Något gick fel." : "Something went wrong."));
        return;
      }
      setMessage(
        json.message ??
          (lang === "sv"
            ? "Om adressen finns hos oss har en återställningslänk skickats."
            : "If the address exists with us, a reset link has been sent."),
      );
      if (json.devResetUrl) setDevResetUrl(json.devResetUrl);
    } catch {
      setError(lang === "sv" ? "Nätverksfel. Försök igen." : "Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-4" noValidate>
      <label className="flex flex-col gap-1.5">
        <span className="font-label text-label-md text-on-surface">
          {lang === "sv" ? "E-postadress" : "Email address"}
        </span>
        <input
          type="email"
          required
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="namn@exempel.se"
          className="min-h-[44px] w-full rounded border-outline-variant bg-surface-container-lowest font-body text-body-md focus:border-primary focus:ring-primary"
        />
      </label>

      {error ? (
        <p role="alert" className="font-body text-label-md text-error">
          {error}
        </p>
      ) : null}

      {message ? (
        <div className="rounded border border-success-container bg-success-container/40 px-3 py-2.5 flex flex-col gap-1.5">
          <p className="font-body text-label-md text-on-success-container">{message}</p>
          {devResetUrl ? (
            <Link href={devResetUrl} className="font-label text-label-md text-primary underline break-all">
              {lang === "sv" ? "Öppna återställningslänk (demo)" : "Open reset link (demo)"}
            </Link>
          ) : null}
        </div>
      ) : null}

      <button
        type="submit"
        disabled={loading}
        className="min-h-[44px] rounded bg-primary text-on-primary font-label text-label-lg hover:bg-primary-40 disabled:opacity-70"
      >
        {loading
          ? lang === "sv"
            ? "Skickar…"
            : "Sending…"
          : lang === "sv"
            ? "Skicka återställningslänk"
            : "Send reset link"}
      </button>

      <Link href="/logga-in" className="font-label text-label-md text-primary hover:underline text-center">
        {lang === "sv" ? "Tillbaka till inloggning" : "Back to login"}
      </Link>
    </form>
  );
}
