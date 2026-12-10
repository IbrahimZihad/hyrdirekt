import { NextRequest, NextResponse } from "next/server";
import { getSessionAdmin } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { getListingById } from "@/lib/queries";

const ACTIONS = new Set([
  "approve",
  "hide",
  "delete",
  "mark-rented",
  "feature",
  "unfeature",
  "expire",
]);

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const admin = await getSessionAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Inte inloggad som admin." }, { status: 401 });
  }

  const { id } = await params;
  const listingId = Number(id);
  if (!Number.isInteger(listingId)) {
    return NextResponse.json({ error: "Ogiltig annons." }, { status: 400 });
  }
  const listing = getListingById(listingId);
  if (!listing) {
    return NextResponse.json({ error: "Annonsen hittades inte." }, { status: 404 });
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
  const nowIso = now.toISOString();
  const expires = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000).toISOString();

  switch (body.action) {
    case "approve":
      db.prepare(
        `UPDATE listings SET status = 'ACTIVE',
          published_at = COALESCE(published_at, ?),
          expires_at = ?, updated_at = ?
         WHERE id = ?`,
      ).run(nowIso, expires, nowIso, listingId);
      break;
    case "hide":
      db.prepare("UPDATE listings SET status = 'HIDDEN', updated_at = ? WHERE id = ?").run(
        nowIso,
        listingId,
      );
      break;
    case "mark-rented":
      db.prepare("UPDATE listings SET status = 'RENTED', updated_at = ? WHERE id = ?").run(
        nowIso,
        listingId,
      );
      break;
    case "expire":
      db.prepare("UPDATE listings SET status = 'EXPIRED', updated_at = ? WHERE id = ?").run(
        nowIso,
        listingId,
      );
      break;
    case "feature":
      db.prepare("UPDATE listings SET featured = 1, updated_at = ? WHERE id = ?").run(
        nowIso,
        listingId,
      );
      break;
    case "unfeature":
      db.prepare("UPDATE listings SET featured = 0, updated_at = ? WHERE id = ?").run(
        nowIso,
        listingId,
      );
      break;
    case "delete":
      db.prepare("DELETE FROM listing_images WHERE listing_id = ?").run(listingId);
      db.prepare("DELETE FROM reports WHERE listing_id = ?").run(listingId);
      db.prepare("DELETE FROM listings WHERE id = ?").run(listingId);
      break;
  }

  return NextResponse.json({ ok: true });
}
