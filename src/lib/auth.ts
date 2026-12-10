import { createHash, randomBytes } from "crypto";
import { cookies } from "next/headers";
import { getDb } from "./db";
import { getAdminById, getLandlordById } from "./queries";
import type { AdminUser, Landlord, Lang } from "@/types";
import { normalizeLang } from "./i18n";

const LANDLORD_COOKIE = "hd_session";
const ADMIN_COOKIE = "hd_admin";
const SESSION_DAYS = 30;

function tokenId(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

export async function createSession(userId: number, type: "landlord" | "admin"): Promise<void> {
  const token = randomBytes(32).toString("hex");
  const id = tokenId(token);
  const createdAt = new Date();
  const expires = new Date(createdAt.getTime() + SESSION_DAYS * 24 * 60 * 60 * 1000);
  getDb()
    .prepare(
      "INSERT INTO sessions (id, user_id, user_type, expires_at, created_at) VALUES (?, ?, ?, ?, ?)",
    )
    .run(id, userId, type, expires.toISOString(), createdAt.toISOString());
  const store = await cookies();
  store.set(type === "admin" ? ADMIN_COOKIE : LANDLORD_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_DAYS * 24 * 60 * 60,
  });
}

export async function destroySession(type: "landlord" | "admin"): Promise<void> {
  const store = await cookies();
  const name = type === "admin" ? ADMIN_COOKIE : LANDLORD_COOKIE;
  const token = store.get(name)?.value;
  if (token) {
    getDb().prepare("DELETE FROM sessions WHERE id = ?").run(tokenId(token));
  }
  store.set(name, "", { httpOnly: true, path: "/", maxAge: 0 });
}

function lookupSession(token: string, type: "landlord" | "admin"): number | null {
  const row = getDb()
    .prepare("SELECT user_id, expires_at FROM sessions WHERE id = ? AND user_type = ?")
    .get(tokenId(token), type) as { user_id: number; expires_at: string } | undefined;
  if (!row) return null;
  if (new Date(row.expires_at).getTime() < Date.now()) {
    getDb().prepare("DELETE FROM sessions WHERE id = ?").run(tokenId(token));
    return null;
  }
  return Number(row.user_id);
}

export async function getSessionLandlord(): Promise<Landlord | null> {
  const store = await cookies();
  const token = store.get(LANDLORD_COOKIE)?.value;
  if (!token) return null;
  const id = lookupSession(token, "landlord");
  if (!id) return null;
  const landlord = getLandlordById(id);
  if (!landlord || landlord.banned) return null;
  return landlord;
}

export async function getSessionAdmin(): Promise<AdminUser | null> {
  const store = await cookies();
  const token = store.get(ADMIN_COOKIE)?.value;
  if (!token) return null;
  const id = lookupSession(token, "admin");
  if (!id) return null;
  return getAdminById(id);
}

export async function getLang(): Promise<Lang> {
  const store = await cookies();
  return normalizeLang(store.get("lang")?.value);
}

export function getClientIp(headers: Headers): string {
  const forwarded = headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim();
  return headers.get("x-real-ip") || "unknown";
}
