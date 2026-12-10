import { NextRequest, NextResponse } from "next/server";
import { getClientIp } from "@/lib/auth";
import { getDb, nowIsoString } from "@/lib/db";
import { getListingById } from "@/lib/queries";
import { rateLimit } from "@/lib/rate-limit";
import { flattenZodError, reportSchema, sanitizeText } from "@/lib/validation";

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const listingId = Number(id);
  if (!Number.isInteger(listingId) || listingId <= 0) {
    return NextResponse.json({ error: "Ogiltig annons." }, { status: 400 });
  }

  const ip = getClientIp(request.headers);
  const limit = rateLimit(`report:${ip}`, 5, 60 * 60 * 1000);
  if (!limit.ok) {
    return NextResponse.json(
      { error: "För många anmälningar. Försök igen senare." },
      { status: 429, headers: { "Retry-After": String(limit.retryAfter) } },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Ogiltig förfrågan." }, { status: 400 });
  }

  const parsed = reportSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Kontrollera fälten.", fields: flattenZodError(parsed.error) },
      { status: 400 },
    );
  }

  const listing = getListingById(listingId);
  if (!listing) {
    return NextResponse.json({ error: "Annonsen hittades inte." }, { status: 404 });
  }

  getDb()
    .prepare(
      `INSERT INTO reports (listing_id, reason, message, reporter_email, status, created_at)
       VALUES (?, ?, ?, ?, 'OPEN', ?)`,
    )
    .run(
      listingId,
      parsed.data.reason,
      sanitizeText(parsed.data.message, 2000),
      parsed.data.reporterEmail ? parsed.data.reporterEmail.toLowerCase() : null,
      nowIsoString(),
    );

  return NextResponse.json({
    ok: true,
    message: "Tack! Din anmälan har tagits emot och granskas av vår moderator.",
  });
}
