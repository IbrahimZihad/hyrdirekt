"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { AMENITIES, CATEGORIES, CITIES, amenityLabel, categoryName, isCategory } from "@/lib/categories";
import { availabilityLabel, formatNumber } from "@/lib/format";
import { getDict } from "@/lib/i18n";
import type { CategoryKey, Lang, ListingCardData } from "@/types";
import { ListingCard } from "./ListingCard";

type ViewMode = "grid" | "map";
type Group = "all" | "residential" | "commercial";
type SortKey = "newest" | "cheapest" | "largest";

interface SearchExplorerProps {
  lang: Lang;
  listings: ListingCardData[];
  lockedCategory?: CategoryKey;
  lockedCity?: string;
  heading?: string;
  intro?: string;
  canonicalPath?: string;
}

const RESIDENTIAL: CategoryKey[] = ["lagenhet", "rum", "villa-radhus"];
const COMMERCIAL: CategoryKey[] = ["butikslokal", "kontor", "lager", "restaurang"];

function parseNum(value: string | null): number | undefined {
  if (!value) return undefined;
  const n = Number(value.replace(/\s/g, ""));
  return Number.isFinite(n) && n > 0 ? n : undefined;
}

export function SearchExplorer({
  lang,
  listings,
  lockedCategory,
  lockedCity,
  heading,
  intro,
}: SearchExplorerProps) {
  const dict = getDict(lang);
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();

  const initialGroup = (params.get("group") as Group) || "all";
  const initialCategory = lockedCategory ?? (params.get("category") as CategoryKey) ?? "";
  const [group, setGroup] = useState<Group>(
    initialGroup === "commercial" || initialGroup === "residential" ? initialGroup : "all",
  );
  const [query, setQuery] = useState(params.get("q") ?? "");
  const [city, setCity] = useState(lockedCity ?? params.get("city") ?? "");
  const [category, setCategory] = useState<CategoryKey | "">(initialCategory);
  const [minRent, setMinRent] = useState<string>(params.get("minRent") ?? "");
  const [maxRent, setMaxRent] = useState<string>(params.get("maxRent") ?? "");
  const [minSize, setMinSize] = useState<string>(params.get("minSize") ?? "");
  const [maxSize, setMaxSize] = useState<string>(params.get("maxSize") ?? "");
  const [minRooms, setMinRooms] = useState<string>(params.get("minRooms") ?? "");
  const [amenities, setAmenities] = useState<string[]>(
    (params.get("amenities") ?? "").split(",").filter(Boolean),
  );
  const [sort, setSort] = useState<SortKey>((params.get("sort") as SortKey) || "newest");
  const [view, setView] = useState<ViewMode>(params.get("view") === "map" ? "map" : "grid");
  const [filterOpen, setFilterOpen] = useState(false);
  const [selectedId, setSelectedId] = useState<number | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = listings.filter((listing) => {
      if (lockedCategory && listing.category !== lockedCategory) return false;
      if (lockedCity && listing.city.toLowerCase() !== lockedCity.toLowerCase()) return false;
      if (category && listing.category !== category) return false;
      if (group === "residential" && !RESIDENTIAL.includes(listing.category)) return false;
      if (group === "commercial" && !COMMERCIAL.includes(listing.category)) return false;
      if (city && listing.city.toLowerCase() !== city.toLowerCase()) return false;
      const rent = listing.rent;
      const minR = parseNum(minRent);
      const maxR = parseNum(maxRent);
      if (minR !== undefined && rent < minR) return false;
      if (maxR !== undefined && rent > maxR) return false;
      const minS = parseNum(minSize);
      const maxS = parseNum(maxSize);
      if (minS !== undefined && listing.size < minS) return false;
      if (maxS !== undefined && listing.size > maxS) return false;
      if (minRooms && (listing.rooms ?? 0) < Number(minRooms)) return false;
      if (q) {
        const haystack = `${listing.title} ${listing.city} ${listing.district}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });

    return list.sort((a, b) => {
      if (sort === "cheapest") return a.rent - b.rent;
      if (sort === "largest") return b.size - a.size;
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });
  }, [
    listings,
    lockedCategory,
    lockedCity,
    category,
    group,
    city,
    minRent,
    maxRent,
    minSize,
    maxSize,
    minRooms,
    query,
    sort,
  ]);

  useEffect(() => {
    const timer = setTimeout(() => {
      const next = new URLSearchParams();
      if (query) next.set("q", query);
      if (city && !lockedCity) next.set("city", city);
      if (group !== "all") next.set("group", group);
      if (category && !lockedCategory) next.set("category", category);
      if (minRent) next.set("minRent", minRent);
      if (maxRent) next.set("maxRent", maxRent);
      if (minSize) next.set("minSize", minSize);
      if (maxSize) next.set("maxSize", maxSize);
      if (minRooms) next.set("minRooms", minRooms);
      if (amenities.length) next.set("amenities", amenities.join(","));
      if (sort !== "newest") next.set("sort", sort);
      if (view === "map") next.set("view", "map");
      const qs = next.toString();
      const target = qs ? `${pathname}?${qs}` : pathname;
      if (typeof window !== "undefined" && `${window.location.pathname}${window.location.search}` !== target) {
        router.replace(target, { scroll: false });
      }
    }, 350);
    return () => clearTimeout(timer);
  }, [
    query,
    city,
    group,
    category,
    minRent,
    maxRent,
    minSize,
    maxSize,
    minRooms,
    amenities,
    sort,
    view,
    lockedCategory,
    lockedCity,
    pathname,
    router,
  ]);

  const activeCount =
    (query ? 1 : 0) +
    (city ? 1 : 0) +
    (group !== "all" ? 1 : 0) +
    (category ? 1 : 0) +
    (minRent ? 1 : 0) +
    (maxRent ? 1 : 0) +
    (minSize ? 1 : 0) +
    (maxSize ? 1 : 0) +
    (minRooms ? 1 : 0) +
    amenities.length;

  function clearAll() {
    setQuery("");
    setCity(lockedCity ?? "");
    setGroup("all");
    setCategory(lockedCategory ?? "");
    setMinRent("");
    setMaxRent("");
    setMinSize("");
    setMaxSize("");
    setMinRooms("");
    setAmenities([]);
    setSort("newest");
  }

  function toggleAmenity(key: string) {
    setAmenities((current) =>
      current.includes(key) ? current.filter((x) => x !== key) : [...current, key],
    );
  }

  const selected =
    filtered.find((l) => l.id === selectedId) ??
    filtered[0] ??
    null;

  const categoryCounts = useMemo(() => {
    const map = new Map<string, number>();
    for (const listing of listings) {
      if (lockedCity && listing.city.toLowerCase() !== lockedCity.toLowerCase()) continue;
      map.set(listing.category, (map.get(listing.category) ?? 0) + 1);
    }
    return map;
  }, [listings, lockedCity]);

  const availableCategories = CATEGORIES.filter((cat) =>
    group === "residential" ? !cat.commercial : group === "commercial" ? cat.commercial : true,
  );

  return (
    <div className="flex flex-col">
      <section className="bg-surface-container-lowest border-b border-outline-variant">
        <div className="max-w-7xl mx-auto px-4 md:px-6 py-4 md:py-5 flex flex-col gap-3">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-2">
            <div className="flex flex-col gap-1">
              <h1 className="font-headline text-headline-md md:text-headline-lg text-on-surface">
                {heading ?? dict.search.title}
              </h1>
              {intro ? (
                <p className="font-body text-body-md text-on-surface-variant max-w-2xl">{intro}</p>
              ) : null}
              <p className="font-label text-label-md text-on-surface-variant tabular-nums">
                {filtered.length} {filtered.length === 1 ? dict.search.result : dict.search.results}
                {city ? ` ${dict.search.in} ${city}` : ""}
                {activeCount > 0 ? ` • ${activeCount} ${dict.search.filtersActive}` : ""}
              </p>
            </div>

            <div className="flex items-center gap-2">
              <div role="group" aria-label={dict.search.grid} className="inline-flex rounded-full bg-surface-container-low p-0.5 border border-outline-variant">
                <button
                  type="button"
                  onClick={() => setView("grid")}
                  aria-pressed={view === "grid"}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full font-label text-label-md ${
                    view === "grid"
                      ? "bg-surface-container-lowest text-on-surface shadow-xs"
                      : "text-on-surface-variant hover:text-on-surface"
                  }`}
                >
                  <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                    grid_view
                  </span>
                  {dict.search.grid}
                </button>
                <button
                  type="button"
                  onClick={() => setView("map")}
                  aria-pressed={view === "map"}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full font-label text-label-md ${
                    view === "map"
                      ? "bg-surface-container-lowest text-on-surface shadow-xs"
                      : "text-on-surface-variant hover:text-on-surface"
                  }`}
                >
                  <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                    map
                  </span>
                  {dict.search.map}
                </button>
              </div>
              <button
                type="button"
                onClick={() => setFilterOpen(true)}
                className="min-h-[38px] inline-flex items-center gap-1.5 px-3.5 rounded-full border border-outline-variant bg-surface-container-lowest font-label text-label-md hover:border-primary"
              >
                <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                  tune
                </span>
                {dict.search.filter}
                {activeCount > 0 ? (
                  <span className="px-1.5 rounded-full bg-primary text-on-primary text-label-sm tabular-nums">
                    {activeCount}
                  </span>
                ) : null}
              </button>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative flex items-center w-full sm:w-56">
              <span className="material-symbols-outlined absolute left-3 text-on-surface-variant text-[18px]" aria-hidden="true">
                search
              </span>
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={lang === "sv" ? "Sök titel, stad, område" : "Search title, city, area"}
                aria-label={lang === "sv" ? "Sök annonser" : "Search listings"}
                className="w-full min-h-[40px] rounded-full border-outline-variant bg-surface text-on-surface font-body text-body-md pl-9 pr-3 focus:border-primary focus:ring-primary"
              />
            </div>

            {!lockedCity ? (
              <select
                aria-label={dict.search.city}
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="min-h-[40px] rounded-full border-outline-variant bg-surface-container-lowest text-on-surface font-label text-label-md py-1.5 pl-3 pr-8 focus:border-primary focus:ring-primary"
              >
                <option value="">{lang === "sv" ? "Alla städer" : "All cities"}</option>
                {CITIES.map((c) => (
                  <option key={c.sv} value={c.sv}>
                    {lang === "sv" ? c.sv : c.en}
                  </option>
                ))}
              </select>
            ) : null}

            {!lockedCategory && group === "all" ? (
              <select
                aria-label={dict.search.category}
                value={category}
                onChange={(e) => setCategory(isCategory(e.target.value) ? e.target.value : "")}
                className="min-h-[40px] rounded-full border-outline-variant bg-surface-container-lowest text-on-surface font-label text-label-md py-1.5 pl-3 pr-8 focus:border-primary focus:ring-primary"
              >
                <option value="">{lang === "sv" ? "Alla kategorier" : "All categories"}</option>
                {availableCategories.map((cat) => (
                  <option key={cat.key} value={cat.key}>
                    {cat[lang === "sv" ? "sv" : "en"]} ({categoryCounts.get(cat.key) ?? 0})
                  </option>
                ))}
              </select>
            ) : null}

            <select
              aria-label={dict.search.maxRent}
              value={maxRent}
              onChange={(e) => setMaxRent(e.target.value)}
              className="min-h-[40px] rounded-full border-outline-variant bg-surface-container-lowest text-on-surface font-label text-label-md py-1.5 pl-3 pr-8 focus:border-primary focus:ring-primary"
            >
              <option value="">{lang === "sv" ? "Hyra: Alla" : "Rent: Any"}</option>
              <option value="10000">{lang === "sv" ? "Upp till 10 000 kr/mån" : "Up to 10,000 SEK/month"}</option>
              <option value="15000">{lang === "sv" ? "Upp till 15 000 kr/mån" : "Up to 15,000 SEK/month"}</option>
              <option value="20000">{lang === "sv" ? "Upp till 20 000 kr/mån" : "Up to 20,000 SEK/month"}</option>
              <option value="30000">{lang === "sv" ? "Upp till 30 000 kr/mån" : "Up to 30,000 SEK/month"}</option>
            </select>

            <select
              aria-label={dict.search.minSize}
              value={minSize}
              onChange={(e) => setMinSize(e.target.value)}
              className="min-h-[40px] rounded-full border-outline-variant bg-surface-container-lowest text-on-surface font-label text-label-md py-1.5 pl-3 pr-8 focus:border-primary focus:ring-primary"
            >
              <option value="">{lang === "sv" ? "Yta: Alla kvm" : "Size: Any m²"}</option>
              <option value="25">{lang === "sv" ? "Från 25 kvm" : "From 25 m²"}</option>
              <option value="50">{lang === "sv" ? "Från 50 kvm" : "From 50 m²"}</option>
              <option value="75">{lang === "sv" ? "Från 75 kvm" : "From 75 m²"}</option>
              <option value="100">{lang === "sv" ? "Från 100 kvm" : "From 100 m²"}</option>
            </select>

            <select
              aria-label={dict.search.sort}
              value={sort}
              onChange={(e) => setSort(e.target.value as SortKey)}
              className="min-h-[40px] rounded-full border-outline-variant bg-surface-container-lowest text-on-surface font-label text-label-md py-1.5 pl-3 pr-8 focus:border-primary focus:ring-primary"
            >
              <option value="newest">{dict.search.newest}</option>
              <option value="cheapest">{dict.search.cheapest}</option>
              <option value="largest">{dict.search.largest}</option>
            </select>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {!lockedCategory ? (
              <div role="group" aria-label={dict.search.category} className="inline-flex rounded-full bg-surface-container-low p-0.5 border border-outline-variant mr-1">
                {(["all", "residential", "commercial"] as Group[]).map((g) => (
                  <button
                    key={g}
                    type="button"
                    onClick={() => {
                      setGroup(g);
                      setCategory("");
                    }}
                    aria-pressed={group === g}
                    className={`px-3 py-1 rounded-full font-label text-label-md ${
                      group === g
                        ? "bg-primary text-on-primary"
                        : "text-on-surface-variant hover:text-on-surface"
                    }`}
                  >
                    {g === "all"
                      ? lang === "sv"
                        ? "Alla"
                        : "All"
                      : g === "residential"
                        ? lang === "sv"
                          ? "Bostad"
                          : "Residential"
                        : lang === "sv"
                          ? "Lokal"
                          : "Commercial"}
                  </button>
                ))}
              </div>
            ) : null}

            {lockedCategory ? (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-primary-container text-on-primary-container font-label text-label-md">
                {categoryName(lockedCategory, lang)}
              </span>
            ) : null}
            {city ? (
              <button
                type="button"
                onClick={() => !lockedCity && setCity("")}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-primary-container text-on-primary-container font-label text-label-md"
              >
                {city}
                {!lockedCity ? (
                  <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
                    close
                  </span>
                ) : null}
              </button>
            ) : null}
            {maxRent ? (
              <button
                type="button"
                onClick={() => setMaxRent("")}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-surface-container-low text-on-surface-variant font-label text-label-md"
              >
                {lang === "sv" ? "Max" : "Max"} {formatNumber(Number(maxRent || 0))} kr
                <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
                  close
                </span>
              </button>
            ) : null}
            {minSize ? (
              <button
                type="button"
                onClick={() => setMinSize("")}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-surface-container-low text-on-surface-variant font-label text-label-md"
              >
                {minSize}+ {dict.common.sqm}
                <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
                  close
                </span>
              </button>
            ) : null}
            {minRooms ? (
              <button
                type="button"
                onClick={() => setMinRooms("")}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-surface-container-low text-on-surface-variant font-label text-label-md"
              >
                {minRooms}+ {dict.common.rooms}
                <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
                  close
                </span>
              </button>
            ) : null}
            {amenities.map((key) => (
              <button
                key={key}
                type="button"
                onClick={() => toggleAmenity(key)}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-primary-container text-on-primary-container font-label text-label-md"
              >
                {amenityLabel(key, lang)}
                <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
                  close
                </span>
              </button>
            ))}
            {activeCount > 0 ? (
              <button
                type="button"
                onClick={clearAll}
                className="font-label text-label-md text-on-surface-variant hover:text-error underline underline-offset-2"
              >
                {dict.search.clear}
              </button>
            ) : null}
          </div>
        </div>
      </section>

      <div className="max-w-7xl w-full mx-auto px-4 md:px-6 py-6 flex-1">
        {filtered.length === 0 ? (
          <div className="py-16 flex flex-col items-center text-center gap-3">
            <span className="material-symbols-outlined text-primary text-[40px]" aria-hidden="true">
              search_off
            </span>
            <h2 className="font-headline text-title-lg text-on-surface">{dict.search.noResults}</h2>
            <p className="font-body text-body-md text-on-surface-variant">{dict.search.noResultsHint}</p>
            <button
              type="button"
              onClick={clearAll}
              className="mt-2 px-4 py-2 rounded bg-primary text-on-primary font-label text-label-lg"
            >
              {dict.search.clear}
            </button>
          </div>
        ) : view === "grid" ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {filtered.map((listing, index) => (
              <ListingCard key={listing.id} listing={listing} lang={lang} priority={index < 3} />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <section aria-label={dict.search.results} className="lg:col-span-7 hidden lg:grid grid-cols-1 sm:grid-cols-2 gap-5">
              {filtered.map((listing) => (
                <div
                  key={listing.id}
                  onMouseEnter={() => setSelectedId(listing.id)}
                  className="contents"
                >
                  <ListingCard listing={listing} lang={lang} />
                </div>
              ))}
            </section>
            <aside
              aria-label={dict.search.map}
              className="hidden lg:block lg:col-span-5 lg:sticky lg:top-36 h-[640px] rounded-md border border-outline-variant overflow-hidden relative bg-surface-container-low"
            >
              <MapPanel listings={filtered} selected={selected} lang={lang} onSelect={setSelectedId} />
            </aside>
            <div className="lg:hidden relative h-[calc(100vh-13rem)] min-h-[420px] rounded-md border border-outline-variant overflow-hidden bg-surface-container-low">
              <MapPanel listings={filtered} selected={selected} lang={lang} onSelect={setSelectedId} />
            </div>
          </div>
        )}
      </div>

      {view === "map" ? (
        <div className="lg:hidden fixed bottom-16 left-1/2 -translate-x-1/2 z-30">
          <button
            type="button"
            onClick={() => setFilterOpen(true)}
            className="min-h-[44px] px-5 rounded-full bg-primary text-on-primary font-label text-label-lg shadow-lg inline-flex items-center gap-2"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              tune
            </span>
            {dict.search.filter}
          </button>
        </div>
      ) : null}

      {filterOpen ? (
        <div className="fixed inset-0 z-50 bg-dark-slate/50 flex items-end md:items-start md:justify-end">
          <button
            type="button"
            aria-label={dict.common.close}
            className="absolute inset-0"
            onClick={() => setFilterOpen(false)}
          />
          <div className="relative w-full md:w-[380px] bg-surface-container-lowest rounded-t-xl md:rounded-none md:h-full p-5 flex flex-col gap-4 max-h-[90vh] md:max-h-none overflow-y-auto animate-fade-in-up">
            <div className="flex items-center justify-between">
              <h2 className="font-headline text-title-lg text-on-surface">{dict.search.filters}</h2>
              <button
                type="button"
                onClick={() => setFilterOpen(false)}
                aria-label={dict.common.close}
                className="w-10 h-10 flex items-center justify-center rounded text-on-surface-variant hover:bg-surface-container-low"
              >
                <span className="material-symbols-outlined" aria-hidden="true">
                  close
                </span>
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-md text-on-surface">{dict.search.minRent}</span>
                <input
                  type="number"
                  inputMode="numeric"
                  value={minRent}
                  onChange={(e) => setMinRent(e.target.value)}
                  placeholder="0"
                  className="min-h-[44px] rounded border-outline-variant bg-surface font-body text-body-md tabular-nums focus:border-primary focus:ring-primary"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-md text-on-surface">{dict.search.maxRent}</span>
                <input
                  type="number"
                  inputMode="numeric"
                  value={maxRent}
                  onChange={(e) => setMaxRent(e.target.value)}
                  placeholder="30 000"
                  className="min-h-[44px] rounded border-outline-variant bg-surface font-body text-body-md tabular-nums focus:border-primary focus:ring-primary"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-md text-on-surface">{dict.search.minSize}</span>
                <input
                  type="number"
                  inputMode="numeric"
                  value={minSize}
                  onChange={(e) => setMinSize(e.target.value)}
                  placeholder="0"
                  className="min-h-[44px] rounded border-outline-variant bg-surface font-body text-body-md tabular-nums focus:border-primary focus:ring-primary"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-md text-on-surface">{dict.search.maxSize}</span>
                <input
                  type="number"
                  inputMode="numeric"
                  value={maxSize}
                  onChange={(e) => setMaxSize(e.target.value)}
                  placeholder="500"
                  className="min-h-[44px] rounded border-outline-variant bg-surface font-body text-body-md tabular-nums focus:border-primary focus:ring-primary"
                />
              </label>
            </div>

            <label className="flex flex-col gap-1">
              <span className="font-label text-label-md text-on-surface">{dict.search.minRooms}</span>
              <select
                value={minRooms}
                onChange={(e) => setMinRooms(e.target.value)}
                className="min-h-[44px] rounded border-outline-variant bg-surface font-body text-body-md focus:border-primary focus:ring-primary"
              >
                <option value="">{dict.search.any}</option>
                <option value="1">1+</option>
                <option value="2">2+</option>
                <option value="3">3+</option>
                <option value="4">4+</option>
              </select>
            </label>

            <fieldset className="flex flex-col gap-2">
              <legend className="font-label text-label-md text-on-surface mb-1">{dict.search.amenities}</legend>
              <div className="grid grid-cols-2 gap-x-3 gap-y-1.5">
                {AMENITIES.map((amenity) => (
                  <label key={amenity.key} className="inline-flex items-center gap-2 font-body text-body-md text-on-surface">
                    <input
                      type="checkbox"
                      checked={amenities.includes(amenity.key)}
                      onChange={() => toggleAmenity(amenity.key)}
                      className="rounded border-outline-variant text-primary focus:ring-primary"
                    />
                    <span>{amenity[lang]}</span>
                  </label>
                ))}
              </div>
            </fieldset>

            <div className="flex items-center justify-between gap-3 pt-2 border-t border-outline-variant mt-auto">
              <button
                type="button"
                onClick={clearAll}
                className="font-label text-label-lg text-on-surface-variant hover:text-on-surface"
              >
                {dict.search.clear}
              </button>
              <button
                type="button"
                onClick={() => setFilterOpen(false)}
                className="min-h-[44px] px-5 rounded bg-primary text-on-primary font-label text-label-lg"
              >
                {lang === "sv" ? `Visa ${filtered.length} annonser` : `Show ${filtered.length} listings`}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}

function MapPanel({
  listings,
  selected,
  lang,
  onSelect,
}: {
  listings: ListingCardData[];
  selected: ListingCardData | null;
  lang: Lang;
  onSelect: (id: number) => void;
}) {
  return (
    <>
      <Image
        src="/images/map-stockholm.jpg"
        alt={lang === "sv" ? "Karta över Sverige med annonser" : "Map of Sweden with listings"}
        fill
        sizes="(max-width: 1024px) 100vw, 40vw"
        className="object-cover opacity-90"
      />
      <div className="absolute inset-0 bg-surface/20" aria-hidden="true" />
      {listings.slice(0, 12).map((listing, index) => {
        const left = 12 + ((listing.id * 37 + index * 11) % 72);
        const top = 14 + ((listing.id * 53 + index * 7) % 60);
        const active = selected?.id === listing.id;
        return (
          <button
            key={listing.id}
            type="button"
            onClick={() => onSelect(listing.id)}
            style={{ left: `${left}%`, top: `${top}%` }}
            className={`absolute -translate-x-1/2 -translate-y-1/2 px-3 py-1 rounded-full font-label text-label-md tabular-nums shadow-md transition-transform hover:scale-105 ${
              active
                ? "bg-secondary text-on-secondary ring-2 ring-surface-container-lowest z-10"
                : "bg-primary text-on-primary"
            }`}
            aria-label={`${listing.title}, ${formatNumber(listing.rent)} kr`}
          >
            {formatNumber(listing.rent)} kr
          </button>
        );
      })}
      {selected ? (
        <div className="absolute bottom-4 left-4 right-4 bg-surface-container-lowest border border-outline-variant rounded-md p-3 shadow-lg flex items-center gap-3.5">
          {selected.images[0] ? (
            <Image
              src={selected.images[0].url}
              alt={selected.images[0].alt}
              width={96}
              height={80}
              className="w-24 h-20 rounded object-cover shrink-0"
            />
          ) : null}
          <div className="flex flex-col gap-0.5 flex-1 min-w-0">
            <span className="font-headline text-title-md text-on-surface tabular-nums">
              {formatNumber(selected.rent)} kr/{lang === "sv" ? "mån" : "month"}
            </span>
            <span className="font-body text-body-md text-on-surface-variant tabular-nums">
              {selected.size} {lang === "sv" ? "kvm" : "m²"}
              {selected.rooms ? ` • ${selected.rooms} ${lang === "sv" ? "rum" : "rooms"}` : ""}
            </span>
            <span className="font-label text-label-md text-on-surface">
              {selected.district ? `${selected.district}, ` : ""}
              {selected.city}
            </span>
            <span className="font-label text-label-sm text-success">{availabilityLabel(selected, lang)}</span>
          </div>
          <Link
            href={`/annons/${selected.slug}`}
            className="px-3 py-2 rounded bg-primary text-on-primary font-label text-label-md shrink-0 hover:bg-primary-40"
          >
            {lang === "sv" ? "Visa" : "View"}
          </Link>
        </div>
      ) : null}
    </>
  );
}
