import Image from "next/image";
import Link from "next/link";
import { availabilityLabel, formatDate, formatNumber } from "@/lib/format";
import { categoryName } from "@/lib/categories";
import { getDict } from "@/lib/i18n";
import type { Lang, ListingCardData } from "@/types";

export function ListingCard({
  listing,
  lang,
  priority = false,
}: {
  listing: ListingCardData;
  lang: Lang;
  priority?: boolean;
}) {
  const dict = getDict(lang);
  const cover = listing.images[0];
  const location = listing.district ? `${listing.district}, ${listing.city}` : listing.city;

  return (
    <Link
      href={`/annons/${listing.slug}`}
      className="group bg-surface-container-lowest border border-outline-variant rounded-md overflow-hidden flex flex-col h-full hover:border-primary hover:shadow-md transition-all duration-state-change"
    >
      <div className="relative aspect-video bg-surface-container-low overflow-hidden">
        {cover ? (
          <Image
            src={cover.url}
            alt={cover.alt}
            fill
            priority={priority}
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            className="object-cover transition-transform duration-300 group-hover:scale-[1.02]"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-on-surface-variant">
            <span className="material-symbols-outlined text-[40px]" aria-hidden="true">
              home_work
            </span>
          </div>
        )}
        <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-surface-container-lowest text-on-surface font-label text-label-md border border-outline-variant">
          {categoryName(listing.category, lang)}
        </span>
        {listing.featured ? (
          <span className="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-secondary text-on-secondary font-label text-label-sm">
            {dict.common.featured}
          </span>
        ) : null}
        <span className="absolute bottom-3 right-3 px-2.5 py-1 rounded-full bg-dark-slate/85 text-on-dark-slate font-label text-label-sm tabular-nums">
          {listing.images.length} {listing.images.length === 1 ? dict.common.image : dict.common.images}
        </span>
      </div>

      <div className="p-4 flex flex-col gap-2 flex-1">
        <div className="flex items-baseline justify-between gap-2">
          <span className="font-headline text-title-lg text-on-surface tabular-nums">
            {formatNumber(listing.rent)} kr/{lang === "sv" ? "mån" : "month"}
          </span>
          <span className="font-body text-body-md text-on-surface-variant tabular-nums text-right">
            {listing.size} {dict.common.sqm}
            {listing.rooms ? ` • ${listing.rooms} ${dict.common.rooms}` : listing.floor ? ` • ${listing.floor}` : ""}
          </span>
        </div>
        <p className="font-body text-body-md text-on-surface line-clamp-1">{listing.title}</p>
        <p className="font-body text-label-md text-on-surface-variant flex items-center gap-1">
          <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
            location_on
          </span>
          {location}
        </p>
        <div className="flex items-center gap-1.5 pt-1 mt-auto">
          <span
            className={`w-2 h-2 rounded-full ${
              listing.status === "RENTED" ? "bg-on-surface-variant" : "bg-success"
            }`}
            aria-hidden="true"
          />
          <span
            className={`font-label text-label-md ${
              listing.status === "RENTED" ? "text-on-surface-variant" : "text-success"
            }`}
          >
            {availabilityLabel(listing, lang)}
          </span>
        </div>
      </div>
    </Link>
  );
}
