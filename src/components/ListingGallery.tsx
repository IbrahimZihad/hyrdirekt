"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { getDict } from "@/lib/i18n";
import type { Lang, ListingImage } from "@/types";

export function ListingGallery({
  images,
  title,
  lang,
}: {
  images: ListingImage[];
  title: string;
  lang: Lang;
}) {
  const dict = getDict(lang);
  const [open, setOpen] = useState(false);
  const [index, setIndex] = useState(0);
  const [copied, setCopied] = useState(false);

  const close = useCallback(() => setOpen(false), []);
  const next = useCallback(() => setIndex((i) => (i + 1) % images.length), [images.length]);
  const prev = useCallback(() => setIndex((i) => (i - 1 + images.length) % images.length), [images.length]);

  useEffect(() => {
    if (!open) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") close();
      if (e.key === "ArrowRight") next();
      if (e.key === "ArrowLeft") prev();
    }
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open, close, next, prev]);

  async function share() {
    try {
      if (navigator.share) {
        await navigator.share({ title, url: window.location.href });
      } else {
        await navigator.clipboard.writeText(window.location.href);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      }
    } catch {
      // user cancelled
    }
  }

  if (images.length === 0) {
    return (
      <div className="aspect-video md:h-[420px] rounded-lg bg-surface-container-low flex items-center justify-center text-on-surface-variant">
        <span className="material-symbols-outlined text-[48px]" aria-hidden="true">
          home_work
        </span>
      </div>
    );
  }

  return (
    <>
      <section aria-label={lang === "sv" ? "Bildgalleri" : "Photo gallery"} className="relative">
        <div className="hidden md:grid grid-cols-4 gap-3">
          <button
            type="button"
            onClick={() => {
              setIndex(0);
              setOpen(true);
            }}
            className={`${images.length > 1 ? "md:col-span-2 md:row-span-2" : "md:col-span-4"} relative h-[420px] rounded-l-lg overflow-hidden bg-surface-container-low group`}
          >
            <Image
              src={images[0].url}
              alt={images[0].alt}
              fill
              priority
              sizes="(max-width: 768px) 100vw, 50vw"
              className="object-cover transition-transform duration-300 group-hover:scale-[1.01]"
            />
            <span className="sr-only">{images[0].alt}</span>
          </button>
          {images.slice(1, 5).map((img, i) => (
            <button
              key={img.id}
              type="button"
              onClick={() => {
                setIndex(i + 1);
                setOpen(true);
              }}
              className={`relative h-[204px] overflow-hidden bg-surface-container-low group ${
                i === 0 ? "rounded-tr-lg" : i === 3 ? "rounded-br-lg" : ""
              }`}
            >
              <Image
                src={img.url}
                alt={img.alt}
                fill
                sizes="25vw"
                className="object-cover transition-transform duration-300 group-hover:scale-[1.02]"
              />
            </button>
          ))}
          {images.length > 5 ? (
            <button
              type="button"
              onClick={() => {
                setIndex(4);
                setOpen(true);
              }}
              className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 px-3.5 py-2 rounded bg-surface-container-lowest/95 text-on-surface border border-outline-variant font-label text-label-md shadow-sm hover:bg-surface-container-lowest"
            >
              <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                photo_library
              </span>
              + {dict.listing.galleryAll} ({images.length})
            </button>
          ) : null}
        </div>

        <div className="md:hidden relative aspect-[4/3] bg-surface-container-low overflow-hidden">
          <div className="flex h-full overflow-x-auto snap-x snap-mandatory scrollbar-none">
            {images.map((img, i) => (
              <button
                key={img.id}
                type="button"
                onClick={() => {
                  setIndex(i);
                  setOpen(true);
                }}
                className="relative min-w-full h-full snap-center"
              >
                <Image
                  src={img.url}
                  alt={img.alt}
                  fill
                  priority={i === 0}
                  sizes="100vw"
                  className="object-cover"
                />
              </button>
            ))}
          </div>
          <div className="absolute top-3 left-3 right-3 flex items-center justify-between pointer-events-none">
            <Link
              href="/annonser"
              aria-label={dict.common.back}
              className="pointer-events-auto w-11 h-11 rounded-full bg-surface-container-lowest/95 text-on-surface flex items-center justify-center shadow-sm"
            >
              <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                arrow_back
              </span>
            </Link>
            <button
              type="button"
              onClick={share}
              aria-label={dict.listing.share}
              className="pointer-events-auto w-11 h-11 rounded-full bg-surface-container-lowest/95 text-on-surface flex items-center justify-center shadow-sm"
            >
              <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                share
              </span>
            </button>
          </div>
          <span className="absolute bottom-3 right-3 px-3 py-1 rounded-full bg-dark-slate/85 text-on-dark-slate font-label text-label-md tabular-nums">
            {images.length} {images.length === 1 ? dict.common.image : dict.common.images}
          </span>
          {copied ? (
            <span className="absolute bottom-3 left-3 px-2 py-1 rounded bg-surface-container-lowest text-on-surface font-label text-label-sm">
              {lang === "sv" ? "Länk kopierad" : "Link copied"}
            </span>
          ) : null}
        </div>
      </section>

      {open ? (
        <div className="fixed inset-0 z-[60] bg-dark-slate/95 flex flex-col">
          <div className="flex items-center justify-between px-4 py-3 text-on-dark-slate">
            <span className="font-label text-label-md tabular-nums">
              {index + 1} / {images.length}
            </span>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label={dict.common.close}
              className="w-11 h-11 flex items-center justify-center rounded hover:bg-white/10"
            >
              <span className="material-symbols-outlined text-[24px]" aria-hidden="true">
                close
              </span>
            </button>
          </div>
          <div className="flex-1 relative min-h-0">
            <Image
              src={images[index].url}
              alt={images[index].alt}
              fill
              sizes="100vw"
              className="object-contain"
            />
            {images.length > 1 ? (
              <>
                <button
                  type="button"
                  onClick={prev}
                  aria-label={lang === "sv" ? "Föregående bild" : "Previous photo"}
                  className="absolute left-3 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-surface-container-lowest/90 text-on-surface flex items-center justify-center"
                >
                  <span className="material-symbols-outlined" aria-hidden="true">
                    chevron_left
                  </span>
                </button>
                <button
                  type="button"
                  onClick={next}
                  aria-label={lang === "sv" ? "Nästa bild" : "Next photo"}
                  className="absolute right-3 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-surface-container-lowest/90 text-on-surface flex items-center justify-center"
                >
                  <span className="material-symbols-outlined" aria-hidden="true">
                    chevron_right
                  </span>
                </button>
              </>
            ) : null}
            <p className="absolute bottom-4 left-4 right-4 text-center font-body text-body-md text-on-dark-slate-muted">
              {images[index].alt}
            </p>
          </div>
          <div className="px-4 py-3 flex gap-2 overflow-x-auto scrollbar-none">
            {images.map((img, i) => (
              <button
                key={img.id}
                type="button"
                onClick={() => setIndex(i)}
                className={`relative w-16 h-12 rounded overflow-hidden shrink-0 ${
                  i === index ? "ring-2 ring-secondary" : "opacity-60 hover:opacity-100"
                }`}
                aria-label={img.alt}
              >
                <Image src={img.url} alt="" fill sizes="64px" className="object-cover" />
              </button>
            ))}
          </div>
        </div>
      ) : null}
    </>
  );
}
