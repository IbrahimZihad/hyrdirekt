import type { CategoryKey, Lang } from "@/types";

export interface CategoryDef {
  key: CategoryKey;
  slug: CategoryKey;
  icon: string;
  commercial: boolean;
  sv: string;
  en: string;
  svPlural: string;
  enPlural: string;
  svSingularLower: string;
}

export const CATEGORIES: CategoryDef[] = [
  {
    key: "lagenhet",
    slug: "lagenhet",
    icon: "apartment",
    commercial: false,
    sv: "Lägenhet",
    en: "Apartment",
    svPlural: "Lägenheter",
    enPlural: "Apartments",
    svSingularLower: "lägenhet",
  },
  {
    key: "rum",
    slug: "rum",
    icon: "bed",
    commercial: false,
    sv: "Rum",
    en: "Room",
    svPlural: "Rum",
    enPlural: "Rooms",
    svSingularLower: "rum",
  },
  {
    key: "villa-radhus",
    slug: "villa-radhus",
    icon: "home",
    commercial: false,
    sv: "Villa / Radhus",
    en: "House / Townhouse",
    svPlural: "Villor & radhus",
    enPlural: "Houses & townhouses",
    svSingularLower: "villa eller radhus",
  },
  {
    key: "butikslokal",
    slug: "butikslokal",
    icon: "storefront",
    commercial: true,
    sv: "Butikslokal",
    en: "Retail space",
    svPlural: "Butikslokaler",
    enPlural: "Retail spaces",
    svSingularLower: "butikslokal",
  },
  {
    key: "kontor",
    slug: "kontor",
    icon: "work",
    commercial: true,
    sv: "Kontor",
    en: "Office",
    svPlural: "Kontor",
    enPlural: "Offices",
    svSingularLower: "kontor",
  },
  {
    key: "lager",
    slug: "lager",
    icon: "warehouse",
    commercial: true,
    sv: "Lager",
    en: "Warehouse",
    svPlural: "Lagerlokaler",
    enPlural: "Warehouses",
    svSingularLower: "lagerlokal",
  },
  {
    key: "restaurang",
    slug: "restaurang",
    icon: "restaurant",
    commercial: true,
    sv: "Restaurang / Café",
    en: "Restaurant / Café",
    svPlural: "Restauranger & caféer",
    enPlural: "Restaurants & cafés",
    svSingularLower: "restaurang eller café",
  },
];

export const CATEGORY_MAP: Record<string, CategoryDef> = Object.fromEntries(
  CATEGORIES.map((c) => [c.key, c]),
);

export function categoryName(key: CategoryKey, lang: Lang): string {
  return CATEGORY_MAP[key] ? CATEGORY_MAP[key][lang] : key;
}

export function categoryPlural(key: CategoryKey, lang: Lang): string {
  return CATEGORY_MAP[key] ? CATEGORY_MAP[key][lang === "sv" ? "svPlural" : "enPlural"] : key;
}

export function isCategory(value: string): value is CategoryKey {
  return Boolean(CATEGORY_MAP[value]);
}

export const CITIES = [
  { sv: "Stockholm", en: "Stockholm", region: "Stockholms län", regionEn: "Stockholm County" },
  { sv: "Göteborg", en: "Gothenburg", region: "Västra Götalands län", regionEn: "Västra Götaland County" },
  { sv: "Malmö", en: "Malmö", region: "Skåne län", regionEn: "Skåne County" },
  { sv: "Uppsala", en: "Uppsala", region: "Uppsala län", regionEn: "Uppsala County" },
];

export function citySlug(city: string): string {
  return city
    .toLowerCase()
    .replaceAll("å", "a")
    .replaceAll("ä", "a")
    .replaceAll("ö", "o")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export function cityFromSlug(slug: string): string | null {
  const found = CITIES.find((c) => citySlug(c.sv) === slug);
  return found ? found.sv : null;
}

export const AMENITIES = [
  { key: "balkong", icon: "balcony", sv: "Balkong", en: "Balcony" },
  { key: "moblerad", icon: "chair", sv: "Möblerad", en: "Furnished" },
  { key: "husdjur", icon: "pets", sv: "Husdjur tillåtna", en: "Pets allowed" },
  { key: "parkering", icon: "directions_car", sv: "Parkering", en: "Parking" },
  { key: "tvattmaskin", icon: "local_laundry_service", sv: "Tvättmaskin", en: "Washing machine" },
  { key: "hiss", icon: "elevator", sv: "Hiss", en: "Elevator" },
  { key: "forrad", icon: "inventory_2", sv: "Förråd", en: "Storage" },
  { key: "skyltfonster", icon: "storefront", sv: "Skyltfönster", en: "Shop windows" },
  { key: "gatuplan", icon: "door_front", sv: "Gatuplan / egen entré", en: "Street level / own entrance" },
  { key: "handikappanpassad", icon: "accessible", sv: "Handikappanpassad", en: "Accessible" },
  { key: "laddplats", icon: "ev_station", sv: "Laddplats", en: "EV charging" },
  { key: "terrass", icon: "deck", sv: "Terrass", en: "Terrace" },
  { key: "kok", icon: "kitchen", sv: "Kök", en: "Kitchen" },
  { key: "centralt", icon: "location_city", sv: "Centralt läge", en: "Central location" },
] as const;

export const UTILITIES = [
  { key: "varme", icon: "thermostat", sv: "Värme", en: "Heating" },
  { key: "vatten", icon: "water_drop", sv: "Vatten", en: "Water" },
  { key: "el", icon: "bolt", sv: "El", en: "Electricity" },
  { key: "bredband", icon: "wifi", sv: "Bredband", en: "Broadband" },
  { key: "avfall", icon: "delete", sv: "Avfallshantering", en: "Waste collection" },
  { key: "varmvatten", icon: "hot_tub", sv: "Varmvatten", en: "Hot water" },
] as const;

export function amenityLabel(key: string, lang: Lang): string {
  const a = AMENITIES.find((x) => x.key === key);
  return a ? a[lang] : key;
}

export function utilityLabel(key: string, lang: Lang): string {
  const u = UTILITIES.find((x) => x.key === key);
  return u ? u[lang] : key;
}

export function amenityIcon(key: string): string {
  return AMENITIES.find((x) => x.key === key)?.icon ?? "check_circle";
}

export const REPORT_REASONS = [
  { key: "scam", sv: "Misstänkt bluff / förskottsbetalning", en: "Suspected scam / advance payment" },
  { key: "duplicate", sv: "Dubblettannons", en: "Duplicate listing" },
  { key: "wrong-category", sv: "Felaktig kategori", en: "Wrong category" },
  { key: "unavailable", sv: "Annonsen är inte längre tillgänglig", en: "Listing no longer available" },
  { key: "offensive", sv: "Olämpligt innehåll", en: "Offensive content" },
  { key: "other", sv: "Annat", en: "Other" },
] as const;

export function reportReasonLabel(key: string, lang: Lang): string {
  const r = REPORT_REASONS.find((x) => x.key === key);
  return r ? r[lang] : key;
}
