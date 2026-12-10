export type Lang = "sv" | "en";

export type ListingStatus =
  | "DRAFT"
  | "PENDING"
  | "ACTIVE"
  | "RENTED"
  | "HIDDEN"
  | "EXPIRED";

export type CategoryKey =
  | "lagenhet"
  | "rum"
  | "villa-radhus"
  | "butikslokal"
  | "kontor"
  | "lager"
  | "restaurang";

export type ContactMethod = "phone" | "email" | "whatsapp";

export interface ListingImage {
  id: number;
  url: string;
  alt: string;
  sortOrder: number;
}

export interface Landlord {
  id: number;
  name: string;
  email: string;
  phone: string | null;
  company: string | null;
  banned: boolean;
  createdAt: string;
}

export interface AdminUser {
  id: number;
  name: string;
  email: string;
  role: string;
}

export interface Listing {
  id: number;
  landlordId: number;
  slug: string;
  title: string;
  description: string;
  category: CategoryKey;
  city: string;
  district: string | null;
  region: string;
  postalCode: string;
  address: string;
  rent: number;
  size: number;
  rooms: number | null;
  floor: string | null;
  moveIn: string;
  leaseType: string;
  amenities: string[];
  utilities: string[];
  vatNote: string | null;
  contactName: string;
  contactPhone: string;
  contactEmail: string;
  contactMethod: ContactMethod;
  status: ListingStatus;
  featured: boolean;
  views: number;
  contactReveals: number;
  createdAt: string;
  publishedAt: string | null;
  expiresAt: string | null;
  updatedAt: string;
  images: ListingImage[];
  landlord?: Pick<Landlord, "id" | "name" | "company" | "email" | "createdAt">;
}

export interface ListingCardData {
  id: number;
  slug: string;
  title: string;
  category: CategoryKey;
  city: string;
  district: string;
  rent: number;
  size: number;
  rooms: number | null;
  floor: string | null;
  moveIn: string;
  status: ListingStatus;
  featured: boolean;
  createdAt: string;
  images: ListingImage[];
}

export interface Report {
  id: number;
  listingId: number;
  reason: string;
  message: string;
  reporterEmail: string | null;
  status: "OPEN" | "DISMISSED" | "ACTIONED";
  createdAt: string;
  resolvedAt: string | null;
  listing?: Listing;
}

export interface SiteSettings {
  businessName: string;
  streetAddress: string;
  postalCode: string;
  city: string;
  region: string;
  country: string;
  supportPhone: string;
  supportEmail: string;
  orgNumber: string;
  defaultOgImage: string;
  defaultTitle: string;
  defaultDescription: string;
  siteUrl: string;
}
