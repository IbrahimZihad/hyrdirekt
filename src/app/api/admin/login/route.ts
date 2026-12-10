import { NextRequest, NextResponse } from "next/server";
import { createSession, getClientIp } from "@/lib/auth";
import { verifyPassword } from "@/lib/password";
import { getAdminByEmail } from "@/lib/queries";
import { rateLimit } from "@/lib/rate-limit";
import { flattenZodError, loginSchema } from "@/lib/validation";

export async function POST(request: NextRequest) {
  const ip = getClientIp(request.headers);
  const limit = rateLimit(`admin-login:${ip}`, 6, 15 * 60 * 1000);
  if (!limit.ok) {
    return NextResponse.json(
      { error: "För många försök. Vänta och försök igen." },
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

  const admin = getAdminByEmail(parsed.data.email);
  if (!admin || !verifyPassword(parsed.data.password, admin.passwordHash)) {
    return NextResponse.json({ error: "Fel e-post eller lösenord." }, { status: 401 });
  }

  await createSession(admin.id, "admin");
  return NextResponse.json({ ok: true, redirect: "/admin" });
}
