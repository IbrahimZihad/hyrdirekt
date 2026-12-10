import { NextRequest, NextResponse } from "next/server";
import { getSessionAdmin } from "@/lib/auth";
import { getDb } from "@/lib/db";

const ACTIONS = new Set(["dismiss", "actioned", "remove-listing"]);

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const admin = await getSessionAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Inte inloggad som admin." }, { status: 401 });
  }

  const { id } = await params;
  const reportId = Number(id);
  if (!Number.isInteger(reportId)) {
    return NextResponse.json({ error: "Ogiltig rapport." }, { status: 400 });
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
  const report = db
    .prepare("SELECT id, listing_id FROM reports WHERE id = ?")
    .get(reportId) as { id: number; listing_id: number } | undefined;
  if (!report) {
    return NextResponse.json({ error: "Rapporten hittades inte." }, { status: 404 });
  }

  const now = new Date().toISOString();

  if (body.action === "dismiss") {
    db.prepare("UPDATE reports SET status = 'DISMISSED', resolved_at = ? WHERE id = ?").run(
      now,
      reportId,
    );
  } else if (body.action === "actioned") {
    db.prepare("UPDATE reports SET status = 'ACTIONED', resolved_at = ? WHERE id = ?").run(
      now,
      reportId,
    );
  } else {
    const tx = db.transaction(() => {
      db.prepare("UPDATE listings SET status = 'HIDDEN', updated_at = ? WHERE id = ?").run(
        now,
        report.listing_id,
      );
      db.prepare(
        "UPDATE reports SET status = 'ACTIONED', resolved_at = ? WHERE listing_id = ? AND status = 'OPEN'",
      ).run(now, report.listing_id);
    });
    tx();
  }

  return NextResponse.json({ ok: true });
}
