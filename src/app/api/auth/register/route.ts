import { NextRequest, NextResponse } from "next/server";
import { createSession, getClientIp } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { hashPassword } from "@/lib/password";
import { getLandlordByEmail } from "@/lib/queries";
import { rateLimit } from "@/lib/rate-limit";
import { flattenZodError, registerSchema, sanitizeText } from "@/lib/validation";

export async function POST(request: NextRequest) {
  const ip = getClientIp(request.headers);
  const limit = rateLimit(`register:${ip}`, 8, 60 * 60 * 1000);
  if (!limit.ok) {
    return NextResponse.json(
      { error: "För många registreringar. Försök igen senare." },
      { status: 429, headers: { "Retry-After": String(limit.retryAfter) } },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Ogiltig förfrågan." }, { status: 400 });
  }

  const parsed = registerSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Kontrollera fälten.", fields: flattenZodError(parsed.error) },
      { status: 400 },
    );
  }

  const data = parsed.data;
  if (getLandlordByEmail(data.email)) {
    return NextResponse.json(
      { error: "Det finns redan ett konto med den e-postadressen.", fields: { email: "E-postadressen används redan." } },
      { status: 409 },
    );
  }

  const result = getDb()
    .prepare(
      `INSERT INTO landlords (name, email, password_hash, phone, company, banned, created_at)
       VALUES (?, ?, ?, ?, ?, 0, ?)`,
    )
    .run(
      sanitizeText(data.name, 80),
      data.email.toLowerCase(),
      hashPassword(data.password),
      data.phone ? sanitizeText(data.phone, 40) : null,
      data.company ? sanitizeText(data.company, 120) : null,
      new Date().toISOString(),
    );

  await createSession(Number(result.lastInsertRowid), "landlord");
  return NextResponse.json({ ok: true, redirect: "/mina-annonser" });
}
