import { NextRequest, NextResponse } from "next/server";
import { createSession, getClientIp } from "@/lib/auth";
import { verifyPassword } from "@/lib/password";
import { getLandlordByEmail } from "@/lib/queries";
import { rateLimit } from "@/lib/rate-limit";
import { flattenZodError, loginSchema } from "@/lib/validation";

export async function POST(request: NextRequest) {
  const ip = getClientIp(request.headers);
  const limit = rateLimit(`login:${ip}`, 10, 5 * 60 * 1000);
  if (!limit.ok) {
    return NextResponse.json(
      { error: "För många inloggningsförsök. Vänta en stund och försök igen." },
      { status: 429, headers: { "Retry-After": String(limit.retryAfter) } },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Ogiltig förfrågan." }, { status: 400 });
  }

  const parsed = loginSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Kontrollera fälten.", fields: flattenZodError(parsed.error) },
      { status: 400 },
    );
  }

  const account = getLandlordByEmail(parsed.data.email);
  if (!account || !verifyPassword(parsed.data.password, account.passwordHash)) {
    return NextResponse.json({ error: "Fel e-post eller lösenord." }, { status: 401 });
  }
  if (account.banned) {
    return NextResponse.json(
      { error: "Kontot är avstängt. Kontakta support@hyrdirekt.se." },
      { status: 403 },
    );
  }

  await createSession(account.id, "landlord");
  return NextResponse.json({ ok: true, redirect: "/mina-annonser" });
}
