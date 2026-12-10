import { NextRequest, NextResponse } from "next/server";
import { getSessionLandlord } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { getListingById } from "@/lib/queries";
import {
  flattenZodError,
  listingBaseSchema,
  sanitizeText,
} from "@/lib/validation";

async function requireOwnedListing(id: string) {
  const landlord = await getSessionLandlord();
  if (!landlord) {
    return { error: NextResponse.json({ error: "Inte inloggad." }, { status: 401 }) };
  }
  const listingId = Number(id);
  if (!Number.isInteger(listingId) || listingId <= 0) {
    return { error: NextResponse.json({ error: "Ogiltig annons." }, { status: 400 }) };
  }
  const listing = getListingById(listingId);
  if (!listing) {
    return { error: NextResponse.json({ error: "Annonsen hittades inte." }, { status: 404 }) };
  }
  if (listing.landlordId !== landlord.id) {
    return { error: NextResponse.json({ error: "Du äger inte denna annons." }, { status: 403 }) };
  }
  return { listing };
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const owned = await requireOwnedListing(id);
  if (owned.error) return owned.error;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Ogiltig förfrågan." }, { status: 400 });
  }

  const parsed = listingBaseSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Kontrollera fälten.", fields: flattenZodError(parsed.error) },
      { status: 400 },
    );
  }
  const data = parsed.data;
  const db = getDb();

  const tx = db.transaction(() => {
    db.prepare(
      `UPDATE listings SET
        title = ?, description = ?, category = ?, city = ?, district = ?, region = ?,
        postal_code = ?, address = ?, rent = ?, size = ?, rooms = ?, floor = ?,
        move_in = ?, lease_type = ?, amenities = ?, utilities = ?, vat_note = ?,
        contact_name = ?, contact_phone = ?, contact_email = ?, contact_method = ?,
        updated_at = ?
       WHERE id = ?`,
    ).run(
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
      new Date().toISOString(),
      owned.listing!.id,
    );

    db.prepare("DELETE FROM listing_images WHERE listing_id = ?").run(owned.listing!.id);
    const insertImage = db.prepare(
      "INSERT INTO listing_images (listing_id, url, alt, sort_order) VALUES (?, ?, ?, ?)",
    );
    data.images.forEach((image, index) => {
      insertImage.run(owned.listing!.id, image.url, sanitizeText(image.alt, 200), index);
    });
  });
  tx();

  return NextResponse.json({ ok: true, slug: owned.listing!.slug });
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const owned = await requireOwnedListing(id);
  if (owned.error) return owned.error;

  const db = getDb();
  db.prepare("DELETE FROM listing_images WHERE listing_id = ?").run(owned.listing!.id);
  db.prepare("DELETE FROM reports WHERE listing_id = ?").run(owned.listing!.id);
  db.prepare("DELETE FROM listings WHERE id = ?").run(owned.listing!.id);

  return NextResponse.json({ ok: true });
}
