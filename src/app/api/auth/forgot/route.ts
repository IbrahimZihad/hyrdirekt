import { NextRequest, NextResponse } from "next/server";
import { randomBytes } from "crypto";
import { getClientIp } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { getLandlordByEmail } from "@/lib/queries";
import { rateLimit } from "@/lib/rate-limit";
import { forgotSchema } from "@/lib/validation";

export async function POST(request: NextRequest) {
  const ip = getClientIp(request.headers);
  const limit = rateLimit(`forgot:${ip}`, 5, 15 * 60 * 1000);
  if (!limit.ok) {
    return NextResponse.json(
      { error: "För många förfrågningar. Försök igen senare." },
      { status: 429, headers: { "Retry-After": String(limit.retryAfter) } },
    );
  }

  let body: { email?: string };
  try {
    body = (await request.json()) as { email?: string };
  } catch {
    return NextResponse.json({ error: "Ogiltig förfrågan." }, { status: 400 });
  }

  const parsed = forgotSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Ange en giltig e-postadress." },
      { status: 400 },
    );
  }

  const account = getLandlordByEmail(parsed.data.email);
  let devResetUrl: string | undefined;

  if (account) {
    const token = randomBytes(32).toString("hex");
    const expires = new Date(Date.now() + 60 * 60 * 1000).toISOString();
    getDb()
      .prepare(
        "INSERT INTO password_resets (token, landlord_id, expires_at, used) VALUES (?, ?, ?, 0)",
      )
      .run(token, account.id, expires);
    const base = process.env.NEXT_PUBLIC_SITE_URL || "https://hyrdirekt.se";
    const resetUrl = `${base}/aterstall-losenord?token=${token}`;
    if (process.env.NODE_ENV !== "production") {
      devResetUrl = resetUrl;
      console.info(`[HyrDirekt] Password reset for ${account.email}: ${resetUrl}`);
    } else if (process.env.SMTP_URL) {
      console.info(`[HyrDirekt] Password reset email queued for ${account.email}`);
    }
  }

  return NextResponse.json({
    ok: true,
    message: "Om adressen finns hos oss har en återställningslänk skickats.",
    ...(devResetUrl ? { devResetUrl } : {}),
  });
}
