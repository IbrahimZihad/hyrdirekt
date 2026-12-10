import { getDb, SETTINGS_DEFAULTS, nowIsoString } from "./db";
import type {
  AdminUser,
  CategoryKey,
  Landlord,
  Listing,
  ListingCardData,
  ListingImage,
  Report,
  SiteSettings,
} from "@/types";

type Row = Record<string, unknown>;

function parseJsonArray(value: unknown): string[] {
  if (typeof value !== "string" || !value) return [];
  try {
    const parsed = JSON.parse(value);
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === "string") : [];
  } catch {
    return [];
  }
}

function mapImage(row: Row): ListingImage {
  return {
    id: Number(row.id),
    url: String(row.url),
    alt: String(row.alt),
    sortOrder: Number(row.sort_order ?? 0),
  };
}

export function mapListing(row: Row, images: ListingImage[], landlord?: Landlord): Listing {
  return {
    id: Number(row.id),
    landlordId: Number(row.landlord_id),
    slug: String(row.slug),
    title: String(row.title),
    description: String(row.description),
    category: String(row.category) as CategoryKey,
    city: String(row.city),
    district: row.district ? String(row.district) : null,
    region: String(row.region),
    postalCode: String(row.postal_code),
    address: String(row.address),
    rent: Number(row.rent),
    size: Number(row.size),
    rooms: row.rooms === null || row.rooms === undefined ? null : Number(row.rooms),
    floor: row.floor ? String(row.floor) : null,
    moveIn: String(row.move_in),
    leaseType: String(row.lease_type),
    amenities: parseJsonArray(row.amenities),
    utilities: parseJsonArray(row.utilities),
    vatNote: row.vat_note ? String(row.vat_note) : null,
    contactName: String(row.contact_name),
    contactPhone: String(row.contact_phone),
    contactEmail: String(row.contact_email),
    contactMethod: String(row.contact_method) as Listing["contactMethod"],
    status: String(row.status) as Listing["status"],
    featured: Boolean(row.featured),
    views: Number(row.views ?? 0),
    contactReveals: Number(row.contact_reveals ?? 0),
    createdAt: String(row.created_at),
    publishedAt: row.published_at ? String(row.published_at) : null,
    expiresAt: row.expires_at ? String(row.expires_at) : null,
    updatedAt: String(row.updated_at),
    images,
    landlord,
  };
}

function mapLandlord(row: Row): Landlord | undefined {
  if (!row.landlord_name) return undefined;
  return {
    id: Number(row.landlord_id),
    name: String(row.landlord_name),
    email: String(row.landlord_email ?? ""),
    phone: row.landlord_phone ? String(row.landlord_phone) : null,
    company: row.landlord_company ? String(row.landlord_company) : null,
    banned: Boolean(row.landlord_banned),
    createdAt: String(row.landlord_created_at ?? ""),
  };
}

function imagesFor(listingIds: number[]): Map<number, ListingImage[]> {
  const map = new Map<number, ListingImage[]>();
  if (listingIds.length === 0) return map;
  const db = getDb();
  const placeholders = listingIds.map(() => "?").join(",");
  const rows = db
    .prepare(
      `SELECT * FROM listing_images WHERE listing_id IN (${placeholders}) ORDER BY sort_order ASC, id ASC`,
    )
    .all(...listingIds) as Row[];
  for (const row of rows) {
    const id = Number(row.listing_id);
    const list = map.get(id) ?? [];
    list.push(mapImage(row));
    map.set(id, list);
  }
  return map;
}

const BASE_SELECT = `
  SELECT l.*,
    ld.name AS landlord_name,
    ld.email AS landlord_email,
    ld.phone AS landlord_phone,
    ld.company AS landlord_company,
    ld.banned AS landlord_banned,
    ld.created_at AS landlord_created_at
  FROM listings l
  JOIN landlords ld ON ld.id = l.landlord_id
`;

export function getListingImages(listingId: number): ListingImage[] {
  const rows = getDb()
    .prepare("SELECT * FROM listing_images WHERE listing_id = ? ORDER BY sort_order ASC, id ASC")
    .all(listingId) as Row[];
  return rows.map(mapImage);
}

export function getListingBySlug(slug: string): Listing | null {
  const row = getDb().prepare(`${BASE_SELECT} WHERE l.slug = ?`).get(slug) as Row | undefined;
  if (!row) return null;
  return mapListing(row, getListingImages(Number(row.id)), mapLandlord(row));
}

export function getListingById(id: number): Listing | null {
  const row = getDb().prepare(`${BASE_SELECT} WHERE l.id = ?`).get(id) as Row | undefined;
  if (!row) return null;
  return mapListing(row, getListingImages(id), mapLandlord(row));
}

function publicWhere(): string {
  return `l.status = 'ACTIVE' AND (l.expires_at IS NULL OR l.expires_at >= ?)`;
}

export interface PublicFilters {
  category?: string;
  city?: string;
  minRent?: number;
  maxRent?: number;
  minSize?: number;
  maxSize?: number;
  minRooms?: number;
  amenities?: string[];
  q?: string;
  limit?: number;
  excludeId?: number;
  featuredOnly?: boolean;
}

export function listPublicListings(filters: PublicFilters = {}): Listing[] {
  const db = getDb();
  const clauses: string[] = [publicWhere()];
  const params: unknown[] = [nowIsoString()];

  if (filters.category) {
    clauses.push("l.category = ?");
    params.push(filters.category);
  }
  if (filters.city) {
    clauses.push("(lower(l.city) = lower(?) OR lower(l.district) = lower(?))");
    params.push(filters.city, filters.city);
  }
  if (filters.minRent !== undefined) {
    clauses.push("l.rent >= ?");
    params.push(filters.minRent);
  }
  if (filters.maxRent !== undefined) {
    clauses.push("l.rent <= ?");
    params.push(filters.maxRent);
  }
  if (filters.minSize !== undefined) {
    clauses.push("l.size >= ?");
    params.push(filters.minSize);
  }
  if (filters.maxSize !== undefined) {
    clauses.push("l.size <= ?");
    params.push(filters.maxSize);
  }
  if (filters.minRooms !== undefined) {
    clauses.push("COALESCE(l.rooms, 0) >= ?");
    params.push(filters.minRooms);
  }
  if (filters.featuredOnly) {
    clauses.push("l.featured = 1");
  }
  if (filters.excludeId) {
    clauses.push("l.id != ?");
    params.push(filters.excludeId);
  }
  if (filters.q) {
    clauses.push("(lower(l.title) LIKE ? OR lower(l.city) LIKE ? OR lower(l.district) LIKE ?)");
    const term = `%${filters.q.toLowerCase()}%`;
    params.push(term, term, term);
  }
  if (filters.amenities && filters.amenities.length > 0) {
    for (const amenity of filters.amenities) {
      clauses.push("l.amenities LIKE ?");
      params.push(`%${JSON.stringify(amenity).slice(1, -1)}%`);
    }
  }

  const limit = filters.limit ? ` LIMIT ${Math.max(1, Math.min(200, filters.limit))}` : "";
  const rows = db
    .prepare(
      `${BASE_SELECT} WHERE ${clauses.join(" AND ")} ORDER BY l.featured DESC, l.published_at DESC, l.created_at DESC${limit}`,
    )
    .all(...params) as Row[];

  const imageMap = imagesFor(rows.map((r) => Number(r.id)));
  return rows.map((row) => mapListing(row, imageMap.get(Number(row.id)) ?? [], mapLandlord(row)));
}

export function toCard(listing: Listing): ListingCardData {
  return {
    id: listing.id,
    slug: listing.slug,
    title: listing.title,
    category: listing.category,
    city: listing.city,
    district: listing.district ?? "",
    rent: listing.rent,
    size: listing.size,
    rooms: listing.rooms,
    floor: listing.floor,
    moveIn: listing.moveIn,
    status: listing.status,
    featured: listing.featured,
    createdAt: listing.createdAt,
    images: listing.images,
  };
}

export function categoryCounts(): Record<string, number> {
  const rows = getDb()
    .prepare(
      `SELECT category, COUNT(*) AS c FROM listings
       WHERE status = 'ACTIVE' AND (expires_at IS NULL OR expires_at >= ?)
       GROUP BY category`,
    )
    .all(nowIsoString()) as Row[];
  return Object.fromEntries(rows.map((r) => [String(r.category), Number(r.c)]));
}

export function cityCounts(): { city: string; count: number }[] {
  const rows = getDb()
    .prepare(
      `SELECT city, COUNT(*) AS c FROM listings
       WHERE status = 'ACTIVE' AND (expires_at IS NULL OR expires_at >= ?)
       GROUP BY city ORDER BY c DESC`,
    )
    .all(nowIsoString()) as Row[];
  return rows.map((r) => ({ city: String(r.city), count: Number(r.c) }));
}

export function countActiveListings(): number {
  const row = getDb()
    .prepare(`SELECT COUNT(*) AS c FROM listings WHERE ${publicWhere()}`)
    .get(nowIsoString()) as Row;
  return Number(row.c);
}

export function getLandlordListings(landlordId: number): Listing[] {
  const rows = getDb()
    .prepare(`${BASE_SELECT} WHERE l.landlord_id = ? ORDER BY l.created_at DESC`)
    .all(landlordId) as Row[];
  const imageMap = imagesFor(rows.map((r) => Number(r.id)));
  return rows.map((row) => mapListing(row, imageMap.get(Number(row.id)) ?? [], mapLandlord(row)));
}

export function getLandlordById(id: number): Landlord | null {
  const row = getDb().prepare("SELECT * FROM landlords WHERE id = ?").get(id) as Row | undefined;
  if (!row) return null;
  return {
    id: Number(row.id),
    name: String(row.name),
    email: String(row.email),
    phone: row.phone ? String(row.phone) : null,
    company: row.company ? String(row.company) : null,
    banned: Boolean(row.banned),
    createdAt: String(row.created_at),
  };
}

export function getLandlordByEmail(email: string): (Landlord & { passwordHash: string }) | null {
  const row = getDb()
    .prepare("SELECT * FROM landlords WHERE email = ? COLLATE NOCASE")
    .get(email) as Row | undefined;
  if (!row) return null;
  return {
    id: Number(row.id),
    name: String(row.name),
    email: String(row.email),
    phone: row.phone ? String(row.phone) : null,
    company: row.company ? String(row.company) : null,
    banned: Boolean(row.banned),
    createdAt: String(row.created_at),
    passwordHash: String(row.password_hash),
  };
}

export function getAdminByEmail(email: string): (AdminUser & { passwordHash: string }) | null {
  const row = getDb()
    .prepare("SELECT * FROM admin_users WHERE email = ? COLLATE NOCASE")
    .get(email) as Row | undefined;
  if (!row) return null;
  return {
    id: Number(row.id),
    name: String(row.name),
    email: String(row.email),
    role: String(row.role),
    passwordHash: String(row.password_hash),
  };
}

export function getAdminById(id: number): AdminUser | null {
  const row = getDb().prepare("SELECT * FROM admin_users WHERE id = ?").get(id) as Row | undefined;
  if (!row) return null;
  return {
    id: Number(row.id),
    name: String(row.name),
    email: String(row.email),
    role: String(row.role),
  };
}

export function incrementViews(id: number): void {
  try {
    getDb().prepare("UPDATE listings SET views = views + 1 WHERE id = ?").run(id);
  } catch {
    // view counting must never break page rendering
  }
}

export function recordContactReveal(id: number, ip: string): void {
  const db = getDb();
  db.prepare("UPDATE listings SET contact_reveals = contact_reveals + 1 WHERE id = ?").run(id);
  db.prepare("INSERT INTO contact_events (listing_id, ip, created_at) VALUES (?, ?, ?)").run(
    id,
    ip,
    nowIsoString(),
  );
}

export function getListingStats(landlordId: number): { active: number; views: number; reveals: number } {
  const row = getDb()
    .prepare(
      `SELECT
        SUM(CASE WHEN status = 'ACTIVE' THEN 1 ELSE 0 END) AS active,
        COALESCE(SUM(views), 0) AS views,
        COALESCE(SUM(contact_reveals), 0) AS reveals
       FROM listings WHERE landlord_id = ?`,
    )
    .get(landlordId) as Row;
  return {
    active: Number(row.active ?? 0),
    views: Number(row.views ?? 0),
    reveals: Number(row.reveals ?? 0),
  };
}

export function getAdminStats(): {
  active: number;
  newToday: number;
  landlords: number;
  openReports: number;
} {
  const db = getDb();
  const active = db
    .prepare(`SELECT COUNT(*) AS c FROM listings WHERE ${publicWhere()}`)
    .get(nowIsoString()) as Row;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const newToday = db
    .prepare("SELECT COUNT(*) AS c FROM listings WHERE created_at >= ?")
    .get(today.toISOString()) as Row;
  const landlords = db.prepare("SELECT COUNT(*) AS c FROM landlords").get() as Row;
  const openReports = db.prepare("SELECT COUNT(*) AS c FROM reports WHERE status = 'OPEN'").get() as Row;
  return {
    active: Number(active.c),
    newToday: Number(newToday.c),
    landlords: Number(landlords.c),
    openReports: Number(openReports.c),
  };
}

export function getAdminListings(status?: string, q?: string): Listing[] {
  const clauses: string[] = [];
  const params: unknown[] = [];
  if (status && status !== "ALL") {
    if (status === "REPORTED") {
      clauses.push("l.id IN (SELECT listing_id FROM reports WHERE status = 'OPEN')");
    } else if (status === "ACTIVE") {
      clauses.push("l.status = 'ACTIVE'");
    } else {
      clauses.push("l.status = ?");
      params.push(status);
    }
  }
  if (q) {
    clauses.push(
      "(lower(l.title) LIKE ? OR lower(l.city) LIKE ? OR lower(l.contact_email) LIKE ? OR lower(l.slug) LIKE ?)",
    );
    const term = `%${q.toLowerCase()}%`;
    params.push(term, term, term, term);
  }
  const where = clauses.length ? `WHERE ${clauses.join(" AND ")}` : "";
  const rows = getDb()
    .prepare(`${BASE_SELECT} ${where} ORDER BY l.created_at DESC`)
    .all(...params) as Row[];
  const imageMap = imagesFor(rows.map((r) => Number(r.id)));
  return rows.map((row) => mapListing(row, imageMap.get(Number(row.id)) ?? [], mapLandlord(row)));
}

export function getReports(): Report[] {
  const db = getDb();
  const rows = db
    .prepare("SELECT * FROM reports ORDER BY CASE status WHEN 'OPEN' THEN 0 ELSE 1 END, created_at DESC")
    .all() as Row[];
  const reportListingIds = [...new Set(rows.map((r) => Number(r.listing_id)))];
  const imageMap = imagesFor(reportListingIds);
  const listings = new Map<number, Listing>();
  if (reportListingIds.length > 0) {
    const placeholders = reportListingIds.map(() => "?").join(",");
    const listingRows = db
      .prepare(`${BASE_SELECT} WHERE l.id IN (${placeholders})`)
      .all(...reportListingIds) as Row[];
    for (const lr of listingRows) {
      listings.set(Number(lr.id), mapListing(lr, imageMap.get(Number(lr.id)) ?? [], mapLandlord(lr)));
    }
  }
  return rows.map((row) => ({
    id: Number(row.id),
    listingId: Number(row.listing_id),
    reason: String(row.reason),
    message: String(row.message),
    reporterEmail: row.reporter_email ? String(row.reporter_email) : null,
    status: String(row.status) as Report["status"],
    createdAt: String(row.created_at),
    resolvedAt: row.resolved_at ? String(row.resolved_at) : null,
    listing: listings.get(Number(row.listing_id)),
  }));
}

export function getSettings(): SiteSettings {
  const rows = getDb().prepare("SELECT key, value FROM settings").all() as Row[];
  const stored = Object.fromEntries(rows.map((r) => [String(r.key), String(r.value)]));
  const merged = { ...SETTINGS_DEFAULTS, ...stored };
  return {
    businessName: merged.businessName,
    streetAddress: merged.streetAddress,
    postalCode: merged.postalCode,
    city: merged.city,
    region: merged.region,
    country: merged.country,
    supportPhone: merged.supportPhone,
    supportEmail: merged.supportEmail,
    orgNumber: merged.orgNumber,
    defaultOgImage: merged.defaultOgImage,
    defaultTitle: merged.defaultTitle,
    defaultDescription: merged.defaultDescription,
    siteUrl: process.env.NEXT_PUBLIC_SITE_URL || "https://hyrdirekt.se",
  };
}

export function updateSettings(values: Partial<SiteSettings>): void {
  const db = getDb();
  const stmt = db.prepare(
    "INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value",
  );
  const allowed: (keyof SiteSettings)[] = [
    "businessName",
    "streetAddress",
    "postalCode",
    "city",
    "region",
    "country",
    "supportPhone",
    "supportEmail",
    "orgNumber",
    "defaultOgImage",
    "defaultTitle",
    "defaultDescription",
  ];
  const tx = db.transaction(() => {
    for (const key of allowed) {
      const value = values[key];
      if (typeof value === "string") stmt.run(key, value);
    }
  });
  tx();
}

export function getRelatedListings(listing: Listing, limit = 3): Listing[] {
  const rows = listPublicListings({
    category: listing.category,
    limit: limit + 4,
    excludeId: listing.id,
  });
  const sameCity = rows.filter((r) => r.city === listing.city);
  const rest = rows.filter((r) => r.city !== listing.city);
  return [...sameCity, ...rest].slice(0, limit);
}

export function getListingIdBySlug(slug: string): number | null {
  const row = getDb().prepare("SELECT id FROM listings WHERE slug = ?").get(slug) as Row | undefined;
  return row ? Number(row.id) : null;
}
