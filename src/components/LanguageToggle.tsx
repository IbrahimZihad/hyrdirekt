"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import type { Lang } from "@/types";

export function LanguageToggle({ lang, className = "" }: { lang: Lang; className?: string }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  function setLang(next: Lang) {
    if (next === lang) return;
    document.cookie = `lang=${next}; path=/; max-age=${60 * 60 * 24 * 365}; samesite=lax`;
    document.documentElement.lang = next;
    startTransition(() => {
      router.refresh();
    });
  }

  return (
    <div
      role="group"
      aria-label={lang === "sv" ? "Språkval" : "Language"}
      className={`inline-flex items-center rounded-full bg-surface-container-low p-0.5 border border-outline-variant ${className}`}
    >
      {(["sv", "en"] as const).map((code) => (
        <button
          key={code}
          type="button"
          onClick={() => setLang(code)}
          aria-pressed={lang === code}
          disabled={pending}
          className={`px-2.5 py-1 rounded-full font-label text-label-md uppercase transition-colors duration-state-change disabled:opacity-70 ${
            lang === code
              ? "bg-surface-container-lowest text-on-surface shadow-xs"
              : "text-on-surface-variant hover:text-on-surface"
          }`}
        >
          {code}
        </button>
      ))}
    </div>
  );
}
