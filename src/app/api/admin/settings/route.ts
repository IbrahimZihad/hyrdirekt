import { NextRequest, NextResponse } from "next/server";
import { getSessionAdmin } from "@/lib/auth";
import { updateSettings } from "@/lib/queries";
import { flattenZodError, sanitizeText, settingsSchema } from "@/lib/validation";

export async function POST(request: NextRequest) {
  const admin = await getSessionAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Inte inloggad som admin." }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Ogiltig förfrågan." }, { status: 400 });
  }

  const parsed = settingsSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Kontrollera fälten.", fields: flattenZodError(parsed.error) },
      { status: 400 },
    );
  }

  const data = parsed.data;
  updateSettings({
    businessName: sanitizeText(data.businessName, 120),
    streetAddress: sanitizeText(data.streetAddress, 160),
    postalCode: data.postalCode,
    city: sanitizeText(data.city, 80),
    region: sanitizeText(data.region, 80),
    country: data.country.toUpperCase(),
    supportPhone: sanitizeText(data.supportPhone, 40),
    supportEmail: data.supportEmail.toLowerCase(),
    orgNumber: sanitizeText(data.orgNumber, 30),
    defaultOgImage: sanitizeText(data.defaultOgImage, 500),
    defaultTitle: sanitizeText(data.defaultTitle, 200),
    defaultDescription: sanitizeText(data.defaultDescription, 320),
  });

  return NextResponse.json({ ok: true, message: "Inställningarna har sparats." });
}
