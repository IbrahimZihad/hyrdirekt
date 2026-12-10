import { NextRequest, NextResponse } from "next/server";
import { getClientIp } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { hashPassword } from "@/lib/password";
import { rateLimit } from "@/lib/rate-limit";
import { flattenZodError, resetPasswordSchema } from "@/lib/validation";

export async function POST(request: NextRequest) {
  const ip = getClientIp(request.headers);
  const limit = rateLimit(`reset:${ip}`, 10, 15 * 60 * 1000);
  if (!limit.ok) {
    return NextResponse.json(
      { error: "För många försök. Försök igen senare." },
      { status: 429, headers: { "Retry-After": String(limit.retryAfter) } },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Ogiltig förfrågan." }, { status: 400 });
  }

  const parsed = resetPasswordSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Kontrollera fälten.", fields: flattenZodError(parsed.error) },
      { status: 400 },
    );
  }

  const db = getDb();
  const row = db
    .prepare("SELECT landlord_id, expires_at, used FROM password_resets WHERE token = ?")
    .get(parsed.data.token) as
    | { landlord_id: number; expires_at: string; used: number }
    | undefined;

  if (!row || row.used || new Date(row.expires_at).getTime() < Date.now()) {
    return NextResponse.json(
      { error: "Länken är ogiltig eller har gått ut. Begär en ny återställningslänk." },
      { status: 400 },
    );
  }

  const tx = db.transaction(() => {
    db.prepare("UPDATE landlords SET password_hash = ? WHERE id = ?").run(
      hashPassword(parsed.data.password),
      row.landlord_id,
    );
    db.prepare("UPDATE password_resets SET used = 1 WHERE token = ?").run(parsed.data.token);
    db.prepare("DELETE FROM sessions WHERE user_id = ? AND user_type = 'landlord'").run(
      row.landlord_id,
    );
  });
  tx();

  return NextResponse.json({ ok: true, redirect: "/logga-in?reset=1" });
}
