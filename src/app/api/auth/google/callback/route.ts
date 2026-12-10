import { NextRequest, NextResponse } from "next/server";
import { randomBytes } from "crypto";
import { createSession } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { hashPassword } from "@/lib/password";
import { getLandlordByEmail } from "@/lib/queries";

interface GoogleProfile {
  email?: string;
  email_verified?: boolean;
  name?: string;
}

function baseUrl(request: NextRequest): string {
  return (process.env.NEXT_PUBLIC_SITE_URL || new URL(request.url).origin).replace(/\/$/, "");
}

export async function GET(request: NextRequest) {
  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  const base = baseUrl(request);

  if (!clientId || !clientSecret || !code) {
    return NextResponse.redirect(`${base}/logga-in?error=google`);
  }

  try {
    const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        code,
        client_id: clientId,
        client_secret: clientSecret,
        redirect_uri: `${base}/api/auth/google/callback`,
        grant_type: "authorization_code",
      }),
    });
    if (!tokenRes.ok) throw new Error("token exchange failed");
    const tokenJson = (await tokenRes.json()) as { access_token?: string };
    if (!tokenJson.access_token) throw new Error("missing access token");

    const profileRes = await fetch("https://www.googleapis.com/oauth2/v3/userinfo", {
      headers: { Authorization: `Bearer ${tokenJson.access_token}` },
    });
    if (!profileRes.ok) throw new Error("profile fetch failed");
    const profile = (await profileRes.json()) as GoogleProfile;

    if (!profile.email || !profile.email_verified) {
      return NextResponse.redirect(`${base}/logga-in?error=google_email`);
    }

    let account = getLandlordByEmail(profile.email);
    if (!account) {
      const result = getDb()
        .prepare(
          `INSERT INTO landlords (name, email, password_hash, phone, company, banned, created_at)
           VALUES (?, ?, ?, NULL, NULL, 0, ?)`,
        )
        .run(
          profile.name || profile.email.split("@")[0],
          profile.email.toLowerCase(),
          hashPassword(randomBytes(24).toString("hex")),
          new Date().toISOString(),
        );
      account = getLandlordByEmail(profile.email);
      if (!account) throw new Error("account creation failed");
      void result;
    }

    if (account.banned) {
      return NextResponse.redirect(`${base}/logga-in?error=banned`);
    }

    await createSession(account.id, "landlord");
    return NextResponse.redirect(`${base}/mina-annonser`);
  } catch {
    return NextResponse.redirect(`${base}/logga-in?error=google`);
  }
}
