import { NextRequest, NextResponse } from "next/server";
import { getClientIp, getSessionLandlord } from "@/lib/auth";
import { citySlug } from "@/lib/categories";
import { getDb } from "@/lib/db";
import { slugify } from "@/lib/format";
import { rateLimit } from "@/lib/rate-limit";
import { flattenZodError, listingBaseSchema, sanitizeText } from "@/lib/validation";

const LISTING_DAYS = 30;

export async function POST(request: NextRequest) {
  const landlord = await getSessionLandlord();
  if (!landlord) {
    return NextResponse.json(
      { error: "Du behöver vara inloggad för att publicera en annons.", loginRequired: true },
      { status: 401 },
    );
  }

  const ip = getClientIp(request.headers);
  const limit = rateLimit(`listing-create:${landlord.id}:${ip}`, 10, 60 * 60 * 1000);
  if (!limit.ok) {
    return NextResponse.json(
      { error: "För många annonser skapade. Försök igen senare." },
      { status: 429, headers: { "Retry-After": String(limit.retryAfter) } },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Ogiltig förfrågan." }, { status: 400 });
  }

  const parsed = listingBaseSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Kontrollera fälten och försök igen.", fields: flattenZodError(parsed.error) },
      { status: 400 },
    );
  }
  const data = parsed.data;

  const db = getDb();
  const now = new Date();
  const expires = new Date(now.getTime() + LISTING_DAYS * 24 * 60 * 60 * 1000);
  const tempSlug = `utkast-${now.getTime()}-${Math.random().toString(36).slice(2, 8)}`;

  const insert = db.prepare(
    `INSERT INTO listings (
      landlord_id, slug, title, description, category, city, district, region, postal_code, address,
      rent, size, rooms, floor, move_in, lease_type, amenities, utilities, vat_note,
      contact_name, contact_phone, contact_email, contact_method, status, featured,
      views, contact_reveals, created_at, published_at, expires_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'PENDING', 0, 0, 0, ?, NULL, ?, ?)`,
  );

  const tx = db.transaction(() => {
    const result = insert.run(
      landlord.id,
      tempSlug,
      sanitizeText(data.title, 120),
      sanitizeText(data.description, 6000),
      data.category,
      sanitizeText(data.city, 80),
      data.district ? sanitizeText(data.district, 80) : null,
      sanitizeText(data.region, 80),
      data.postalCode,
      sanitizeText(data.address, 160),
      data.rent,
      data.size,
      data.rooms ?? null,
      data.floor ? sanitizeText(data.floor, 40) : null,
      data.moveIn,
      data.leaseType,
      JSON.stringify(data.amenities),
      JSON.stringify(data.utilities),
      data.vatNote ? sanitizeText(data.vatNote, 500) : null,
      sanitizeText(data.contactName, 100),
      data.contactPhone,
      data.contactEmail.toLowerCase(),
      data.contactMethod,
      now.toISOString(),
      expires.toISOString(),
      now.toISOString(),
    );

    const id = Number(result.lastInsertRowid);
    const slug = `${slugify(data.title).slice(0, 70)}-${citySlug(data.city)}-${id}`;
    db.prepare("UPDATE listings SET slug = ? WHERE id = ?").run(slug, id);

    const insertImage = db.prepare(
      "INSERT INTO listing_images (listing_id, url, alt, sort_order) VALUES (?, ?, ?, ?)",
    );
    data.images.forEach((image, index) => {
      insertImage.run(id, image.url, sanitizeText(image.alt, 200), index);
    });

    return { id, slug };
  });

  try {
    const created = tx();
    return NextResponse.json({
      ok: true,
      id: created.id,
      slug: created.slug,
      status: "PENDING",
      message:
        "Din annons har skickats in och granskas av en moderator innan den publiceras.",
    });
  } catch {
    return NextResponse.json(
      { error: "Kunde inte spara annonsen. Försök igen." },
      { status: 500 },
    );
  }
}
