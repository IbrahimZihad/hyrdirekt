import { z } from "zod";

export const registerSchema = z.object({
  name: z.string().trim().min(2, "Namn krävs").max(80),
  email: z.string().trim().email("Ogiltig e-postadress").max(160),
  password: z.string().min(8, "Lösenordet måste vara minst 8 tecken").max(128),
  phone: z.string().trim().max(40).optional().or(z.literal("")),
  company: z.string().trim().max(120).optional().or(z.literal("")),
  gdpr: z.literal(true, { errorMap: () => ({ message: "Du måste godkänna villkoren" }) }),
});

export const loginSchema = z.object({
  email: z.string().trim().email("Ogiltig e-postadress"),
  password: z.string().min(1, "Lösenord krävs"),
});

export const forgotSchema = z.object({
  email: z.string().trim().email("Ogiltig e-postadress"),
});

export const resetPasswordSchema = z.object({
  token: z.string().min(10),
  password: z.string().min(8, "Lösenordet måste vara minst 8 tecken").max(128),
});

export const imageSchema = z.object({
  url: z.string().min(1).max(2048),
  alt: z.string().trim().min(3).max(200),
});

export const listingBaseSchema = z.object({
  title: z.string().trim().min(8, "Rubriken måste vara minst 8 tecken").max(120),
  description: z.string().trim().min(40, "Beskrivningen måste vara minst 40 tecken").max(6000),
  category: z.enum(["lagenhet", "rum", "villa-radhus", "butikslokal", "kontor", "lager", "restaurang"]),
  city: z.string().trim().min(2).max(80),
  district: z.string().trim().max(80).optional().or(z.literal("")),
  region: z.string().trim().min(2).max(80),
  postalCode: z
    .string()
    .trim()
    .regex(/^\d{3}\s?\d{2}$/, "Ange ett svenskt postnummer, t.ex. 113 22"),
  address: z.string().trim().min(3).max(160),
  rent: z.coerce.number().int().min(0).max(2_000_000),
  size: z.coerce.number().int().min(1, "Yta krävs").max(100_000),
  rooms: z.coerce.number().int().min(0).max(100).optional().nullable(),
  floor: z.string().trim().max(40).optional().or(z.literal("")),
  moveIn: z.string().trim().min(1),
  leaseType: z.enum(["first", "second", "short", "commercial"]),
  amenities: z.array(z.string().max(40)).max(30).default([]),
  utilities: z.array(z.string().max(40)).max(30).default([]),
  vatNote: z.string().trim().max(500).optional().or(z.literal("")),
  contactName: z.string().trim().min(2, "Kontaktnamn krävs").max(100),
  contactPhone: z
    .string()
    .trim()
    .min(6, "Telefonnummer krävs")
    .max(30)
    .regex(/^[0-9+\s()-]+$/, "Ogiltigt telefonnummer"),
  contactEmail: z.string().trim().email("Ogiltig e-postadress").max(160),
  contactMethod: z.enum(["phone", "email", "whatsapp"]),
  gdpr: z.literal(true, { errorMap: () => ({ message: "Du måste godkänna GDPR-villkoren" }) }),
  images: z.array(imageSchema).min(1, "Minst en bild krävs").max(12),
});

export const reportSchema = z.object({
  reason: z.string().trim().min(2).max(80),
  message: z.string().trim().min(8, "Beskriv problemet med minst 8 tecken").max(2000),
  reporterEmail: z.string().trim().email().optional().or(z.literal("")),
});

export const settingsSchema = z.object({
  businessName: z.string().trim().min(2).max(120),
  streetAddress: z.string().trim().min(3).max(160),
  postalCode: z.string().trim().regex(/^\d{3}\s?\d{2}$/),
  city: z.string().trim().min(2).max(80),
  region: z.string().trim().min(2).max(80),
  country: z.string().trim().length(2),
  supportPhone: z.string().trim().min(6).max(40),
  supportEmail: z.string().trim().email(),
  orgNumber: z.string().trim().max(30),
  defaultOgImage: z.string().trim().min(1).max(500),
  defaultTitle: z.string().trim().min(10).max(200),
  defaultDescription: z.string().trim().min(20).max(320),
});

export function flattenZodError(error: z.ZodError): Record<string, string> {
  const fields: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = issue.path.join(".") || "form";
    if (!fields[key]) fields[key] = issue.message;
  }
  return fields;
}

export function sanitizeText(input: string, max = 5000): string {
  return input
    .replace(/<script[\s\S]*?<\/script>/gi, "")
    .replace(/<[^>]+>/g, "")
    .trim()
    .slice(0, max);
}
