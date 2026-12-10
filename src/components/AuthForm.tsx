"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { getDict } from "@/lib/i18n";
import type { Lang } from "@/types";

type Mode = "login" | "register";

export function AuthForm({ lang, mode }: { lang: Lang; mode: Mode }) {
  const dict = getDict(lang);
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fields, setFields] = useState<Record<string, string>>({});
  const [showPassword, setShowPassword] = useState(false);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [phone, setPhone] = useState("");
  const [company, setCompany] = useState("");
  const [gdpr, setGdpr] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setFields({});
    try {
      const endpoint = mode === "login" ? "/api/auth/login" : "/api/auth/register";
      const payload =
        mode === "login"
          ? { email, password }
          : { name, email, password, phone, company, gdpr };
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = (await res.json().catch(() => ({}))) as {
        error?: string;
        fields?: Record<string, string>;
        redirect?: string;
      };
      if (!res.ok) {
        setError(json.error ?? dict.create.error);
        setFields(json.fields ?? {});
        return;
      }
      const nextParam =
        typeof window !== "undefined"
          ? new URLSearchParams(window.location.search).get("next")
          : null;
      const destination =
        nextParam && nextParam.startsWith("/") && !nextParam.startsWith("//")
          ? nextParam
          : (json.redirect ?? "/mina-annonser");
      router.push(destination);
      router.refresh();
    } catch {
      setError(lang === "sv" ? "Nätverksfel. Försök igen." : "Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  const inputClass =
    "min-h-[44px] w-full rounded border-outline-variant bg-surface-container-lowest text-on-surface font-body text-body-md focus:border-primary focus:ring-primary";
  const labelClass = "font-label text-label-md text-on-surface";

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-1">
        <h1 className="font-headline text-headline-md text-on-surface">
          {mode === "login" ? dict.auth.tabLogin : dict.auth.tabRegister}
        </h1>
        <p className="font-body text-body-md text-on-surface-variant">
          {mode === "login"
            ? lang === "sv"
              ? "Logga in för att hantera dina annonser och kontaktuppgifter."
              : "Log in to manage your listings and contact details."
            : lang === "sv"
              ? "Skapa ett gratis konto och publicera din första annons på under tre minuter."
              : "Create a free account and publish your first listing in under three minutes."}
        </p>
      </div>

      <a
        href="/api/auth/google"
        className="inline-flex items-center justify-center gap-2.5 min-h-[44px] rounded border border-outline-variant bg-surface-container-lowest text-on-surface font-label text-label-lg hover:bg-surface-container-low"
      >
        <span className="w-5 h-5 rounded-full bg-surface-container flex items-center justify-center font-headline text-label-sm text-primary">
          G
        </span>
        {dict.auth.google}
      </a>

      <div className="flex items-center gap-3">
        <span className="h-px flex-1 bg-outline-variant" />
        <span className="font-body text-label-sm text-on-surface-variant">{dict.auth.orEmail}</span>
        <span className="h-px flex-1 bg-outline-variant" />
      </div>

      <form onSubmit={submit} className="flex flex-col gap-4" noValidate>
        {mode === "register" ? (
          <>
            <label className="flex flex-col gap-1.5">
              <span className={labelClass}>{dict.auth.name}</span>
              <input
                type="text"
                autoComplete="name"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className={inputClass}
              />
              {fields.name ? <span className="font-body text-label-sm text-error">{fields.name}</span> : null}
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label className="flex flex-col gap-1.5">
                <span className={labelClass}>
                  {dict.auth.phone} <span className="text-on-surface-variant">({dict.common.optional})</span>
                </span>
                <input
                  type="tel"
                  autoComplete="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className={inputClass}
                />
              </label>
              <label className="flex flex-col gap-1.5">
                <span className={labelClass}>
                  {dict.auth.company} <span className="text-on-surface-variant">({dict.common.optional})</span>
                </span>
                <input
                  type="text"
                  autoComplete="organization"
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                  className={inputClass}
                />
              </label>
            </div>
          </>
        ) : null}

        <label className="flex flex-col gap-1.5">
          <span className={labelClass}>{dict.auth.email}</span>
          <input
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="namn@exempel.se"
            className={inputClass}
          />
          {fields.email ? <span className="font-body text-label-sm text-error">{fields.email}</span> : null}
        </label>

        <label className="flex flex-col gap-1.5">
          <span className="flex items-center justify-between gap-2">
            <span className={labelClass}>{dict.auth.password}</span>
            {mode === "login" ? (
              <Link href="/glomt-losenord" className="font-label text-label-md text-primary hover:underline">
                {dict.auth.forgot}
              </Link>
            ) : null}
          </span>
          <span className="relative flex items-center">
            <input
              type={showPassword ? "text" : "password"}
              autoComplete={mode === "login" ? "current-password" : "new-password"}
              required
              minLength={mode === "register" ? 8 : undefined}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className={`${inputClass} pr-12`}
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="absolute right-1 w-10 h-10 flex items-center justify-center rounded text-on-surface-variant hover:text-on-surface"
            >
              <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                {showPassword ? "visibility_off" : "visibility"}
              </span>
            </button>
          </span>
          {fields.password ? (
            <span className="font-body text-label-sm text-error">{fields.password}</span>
          ) : mode === "register" ? (
            <span className="font-body text-label-sm text-on-surface-variant">
              {lang === "sv" ? "Minst 8 tecken." : "At least 8 characters."}
            </span>
          ) : null}
        </label>

        {mode === "register" ? (
          <label className="flex items-start gap-2.5 font-body text-body-md text-on-surface-variant">
            <input
              type="checkbox"
              checked={gdpr}
              onChange={(e) => setGdpr(e.target.checked)}
              className="mt-0.5 rounded border-outline-variant text-primary focus:ring-primary"
            />
            <span>
              {dict.auth.gdprAccept}{" "}
              <Link href="/integritetspolicy" className="text-primary underline underline-offset-2">
                {dict.footer.privacy}
              </Link>
              .
            </span>
          </label>
        ) : null}
        {fields.gdpr ? <span className="font-body text-label-sm text-error">{fields.gdpr}</span> : null}

        {error ? (
          <p role="alert" className="rounded border border-error-container bg-error-container/50 px-3 py-2 font-body text-label-md text-on-error-container">
            {error}
          </p>
        ) : null}

        <button
          type="submit"
          disabled={loading || (mode === "register" && !gdpr)}
          className="min-h-[44px] rounded bg-primary text-on-primary font-label text-label-lg hover:bg-primary-40 transition-colors disabled:opacity-60"
        >
          {loading
            ? dict.common.loading
            : mode === "login"
              ? dict.auth.submitLogin
              : dict.auth.submitRegister}
        </button>
      </form>

      <p className="font-body text-body-md text-on-surface-variant text-center">
        {mode === "login" ? dict.auth.noAccount : dict.auth.haveAccount}{" "}
        <Link
          href={mode === "login" ? "/registrera" : "/logga-in"}
          className="font-label text-primary hover:underline"
        >
          {mode === "login" ? dict.auth.registerLink : dict.auth.loginLink}
        </Link>
      </p>

      {mode === "login" ? (
        <div className="rounded border border-outline-variant bg-surface-container-low px-3 py-2">
          <p className="font-label text-label-sm text-on-surface-variant">
            {lang === "sv" ? "Demokonto" : "Demo account"}: anders@lindqvistfastigheter.se / Demo1234!
          </p>
        </div>
      ) : null}
    </div>
  );
}
