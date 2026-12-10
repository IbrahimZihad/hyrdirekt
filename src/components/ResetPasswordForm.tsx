"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import type { Lang } from "@/types";

export function ResetPasswordForm({ lang, token }: { lang: Lang; token: string }) {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (password.length < 8) {
      setError(lang === "sv" ? "Lösenordet måste vara minst 8 tecken." : "Password must be at least 8 characters.");
      return;
    }
    if (password !== confirm) {
      setError(lang === "sv" ? "Lösenorden matchar inte." : "Passwords do not match.");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/auth/reset", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, password }),
      });
      const json = (await res.json().catch(() => ({}))) as { error?: string; redirect?: string };
      if (!res.ok) {
        setError(json.error ?? (lang === "sv" ? "Något gick fel." : "Something went wrong."));
        return;
      }
      router.push(json.redirect ?? "/logga-in?reset=1");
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
          {lang === "sv" ? "Nytt lösenord" : "New password"}
        </span>
        <input
          type="password"
          required
          minLength={8}
          autoComplete="new-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="min-h-[44px] w-full rounded border-outline-variant bg-surface-container-lowest font-body text-body-md focus:border-primary focus:ring-primary"
        />
      </label>
      <label className="flex flex-col gap-1.5">
        <span className="font-label text-label-md text-on-surface">
          {lang === "sv" ? "Bekräfta lösenord" : "Confirm password"}
        </span>
        <input
          type="password"
          required
          minLength={8}
          autoComplete="new-password"
          value={confirm}
          onChange={(e) => setConfirm(e.target.value)}
          className="min-h-[44px] w-full rounded border-outline-variant bg-surface-container-lowest font-body text-body-md focus:border-primary focus:ring-primary"
        />
      </label>

      {error ? (
        <p role="alert" className="font-body text-label-md text-error">
          {error}
        </p>
      ) : null}

      <button
        type="submit"
        disabled={loading}
        className="min-h-[44px] rounded bg-primary text-on-primary font-label text-label-lg hover:bg-primary-40 disabled:opacity-70"
      >
        {loading
          ? lang === "sv"
            ? "Sparar…"
            : "Saving…"
          : lang === "sv"
            ? "Spara nytt lösenord"
            : "Save new password"}
      </button>

      <Link href="/logga-in" className="font-label text-label-md text-primary hover:underline text-center">
        {lang === "sv" ? "Tillbaka till inloggning" : "Back to login"}
      </Link>
    </form>
  );
}
