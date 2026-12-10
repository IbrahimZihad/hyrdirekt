"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function AdminLoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const json = (await res.json().catch(() => ({}))) as { error?: string; redirect?: string };
      if (!res.ok) {
        setError(json.error ?? "Inloggningen misslyckades.");
        return;
      }
      router.push(json.redirect ?? "/admin");
      router.refresh();
    } catch {
      setError("Nätverksfel. Försök igen.");
    } finally {
      setLoading(false);
    }
  }

  const inputClass =
    "min-h-[44px] w-full rounded border-dark-slate-container bg-dark-slate-container/60 text-on-dark-slate placeholder:text-on-dark-slate-muted/70 font-body text-body-md focus:border-primary focus:ring-primary";

  return (
    <form onSubmit={submit} className="flex flex-col gap-4" noValidate>
      <label className="flex flex-col gap-1.5">
        <span className="font-label text-label-md text-on-dark-slate-muted">E-postadress</span>
        <input
          type="email"
          required
          autoComplete="username"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className={inputClass}
        />
      </label>
      <label className="flex flex-col gap-1.5">
        <span className="font-label text-label-md text-on-dark-slate-muted">Lösenord</span>
        <input
          type="password"
          required
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className={inputClass}
        />
      </label>

      {error ? (
        <p role="alert" className="rounded border border-error/40 bg-error/15 px-3 py-2 font-body text-label-md text-on-error">
          {error}
        </p>
      ) : null}

      <button
        type="submit"
        disabled={loading}
        className="min-h-[44px] rounded bg-primary text-on-primary font-label text-label-lg hover:bg-primary-40 disabled:opacity-70"
      >
        {loading ? "Loggar in…" : "Logga in i admin"}
      </button>

      <p className="font-body text-label-sm text-on-dark-slate-muted">
        Demo: admin@hyrdirekt.se / Admin1234!
      </p>
    </form>
  );
}
