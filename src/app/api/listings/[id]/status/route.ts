import { NextRequest, NextResponse } from "next/server";
import { getSessionLandlord } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { getListingById } from "@/lib/queries";

const ACTIONS = new Set(["rented", "active", "renew", "hide"]);

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const listingId = Number(id);
  const landlord = await getSessionLandlord();
  if (!landlord) {
    return NextResponse.json({ error: "Inte inloggad." }, { status: 401 });
  }
  const listing = Number.isInteger(listingId) ? getListingById(listingId) : null;
  if (!listing) {
    return NextResponse.json({ error: "Annonsen hittades inte." }, { status: 404 });
  }
  if (listing.landlordId !== landlord.id) {
    return NextResponse.json({ error: "Du äger inte denna annons." }, { status: 403 });
  }

  let body: { action?: string };
  try {
    body = (await request.json()) as { action?: string };
  } catch {
    return NextResponse.json({ error: "Ogiltig förfrågan." }, { status: 400 });
  }
  if (!body.action || !ACTIONS.has(body.action)) {
    return NextResponse.json({ error: "Okänd åtgärd." }, { status: 400 });
  }

  const db = getDb();
  const now = new Date();
  const expires = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000).toISOString();

  if (body.action === "rented") {
    db.prepare("UPDATE listings SET status = 'RENTED', updated_at = ? WHERE id = ?").run(
      now.toISOString(),
      listingId,
    );
  } else if (body.action === "hide") {
    db.prepare("UPDATE listings SET status = 'HIDDEN', updated_at = ? WHERE id = ?").run(
      now.toISOString(),
      listingId,
    );
  } else {
    db.prepare(
      `UPDATE listings SET status = 'ACTIVE',
        published_at = COALESCE(published_at, ?),
        expires_at = ?, updated_at = ?
       WHERE id = ?`,
    ).run(
      listing.publishedAt ?? now.toISOString(),
      expires,
      now.toISOString(),
      listingId,
    );
  }

  return NextResponse.json({ ok: true });
}
