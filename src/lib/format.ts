import type { Lang, ListingStatus } from "@/types";

export function formatNumber(value: number): string {
  return new Intl.NumberFormat("sv-SE").format(value).replace(/\u00a0/g, " ");
}

export function formatSEK(value: number): string {
  return `${formatNumber(value)} kr`;
}

export function formatRent(value: number, lang: Lang = "sv"): string {
  return `${formatNumber(value)} kr/${lang === "sv" ? "mån" : "month"}`;
}

/** Swedish standard date format YYYY-MM-DD. */
export function formatDate(value: string | Date | null | undefined): string {
  if (!value) return "—";
  const d = typeof value === "string" ? new Date(value) : value;
  if (Number.isNaN(d.getTime())) return "—";
  return d.toISOString().slice(0, 10);
}

export function formatMoveIn(value: string, lang: Lang): string {
  if (!value) return lang === "sv" ? "Enligt överenskommelse" : "By agreement";
  if (value === "omgaende") return lang === "sv" ? "Omgående" : "Immediately";
  return formatDate(value);
}

export function daysLeft(expiresAt: string | null): number {
  if (!expiresAt) return 0;
  const ms = new Date(expiresAt).getTime() - Date.now();
  return Math.max(0, Math.ceil(ms / (1000 * 60 * 60 * 24)));
}

export function statusLabel(status: ListingStatus, lang: Lang): string {
  const sv: Record<ListingStatus, string> = {
    DRAFT: "Utkast",
    PENDING: "Väntar granskning",
    ACTIVE: "Aktiv",
    RENTED: "Uthyrd",
    HIDDEN: "Dold",
    EXPIRED: "Utgången",
  };
  const en: Record<ListingStatus, string> = {
    DRAFT: "Draft",
    PENDING: "Pending review",
    ACTIVE: "Active",
    RENTED: "Rented",
    HIDDEN: "Hidden",
    EXPIRED: "Expired",
  };
  return (lang === "sv" ? sv : en)[status];
}

export function availabilityLabel(listing: { status: ListingStatus; moveIn: string }, lang: Lang): string {
  if (listing.status === "RENTED") return lang === "sv" ? "Uthyrd" : "Rented";
  if (listing.moveIn === "omgaende") return lang === "sv" ? "Tillgänglig nu" : "Available now";
  return lang === "sv" ? `Tillgänglig ${formatDate(listing.moveIn)}` : `Available ${formatDate(listing.moveIn)}`;
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .replaceAll("å", "a")
    .replaceAll("ä", "a")
    .replaceAll("ö", "o")
    .replaceAll("é", "e")
    .replaceAll("ü", "u")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

export function buildListingSlug(title: string, city: string, id: number): string {
  return `${slugify(`${title} ${city}`)}-${id}`;
}

export function normalizePhone(phone: string): string {
  return phone.replace(/[^\d+]/g, "");
}

export function whatsappLink(phone: string, text?: string): string {
  const digits = phone.replace(/\D/g, "");
  const intl = digits.startsWith("46") ? digits : digits.replace(/^0/, "46");
  const query = text ? `?text=${encodeURIComponent(text)}` : "";
  return `https://wa.me/${intl}${query}`;
}

export function truncate(text: string, max: number): string {
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean.length <= max) return clean;
  return `${clean.slice(0, max - 1).trimEnd()}…`;
}
