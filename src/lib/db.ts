import Database from "better-sqlite3";
import { mkdirSync } from "fs";
import path from "path";
import { hashPassword } from "./password";

export type DB = Database.Database;

const SCHEMA = `
CREATE TABLE IF NOT EXISTS landlords (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE COLLATE NOCASE,
  password_hash TEXT NOT NULL,
  phone TEXT,
  company TEXT,
  banned INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS admin_users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE COLLATE NOCASE,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'moderator',
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS sessions (
  id TEXT PRIMARY KEY,
  user_id INTEGER NOT NULL,
  user_type TEXT NOT NULL,
  expires_at TEXT NOT NULL,
  created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_sessions_user ON sessions(user_id, user_type);

CREATE TABLE IF NOT EXISTS password_resets (
  token TEXT PRIMARY KEY,
  landlord_id INTEGER NOT NULL,
  expires_at TEXT NOT NULL,
  used INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS listings (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  landlord_id INTEGER NOT NULL REFERENCES landlords(id),
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  category TEXT NOT NULL,
  city TEXT NOT NULL,
  district TEXT,
  region TEXT NOT NULL,
  postal_code TEXT NOT NULL,
  address TEXT NOT NULL,
  rent INTEGER NOT NULL,
  size INTEGER NOT NULL,
  rooms INTEGER,
  floor TEXT,
  move_in TEXT NOT NULL,
  lease_type TEXT NOT NULL,
  amenities TEXT NOT NULL DEFAULT '[]',
  utilities TEXT NOT NULL DEFAULT '[]',
  vat_note TEXT,
  contact_name TEXT NOT NULL,
  contact_phone TEXT NOT NULL,
  contact_email TEXT NOT NULL,
  contact_method TEXT NOT NULL DEFAULT 'phone',
  status TEXT NOT NULL DEFAULT 'ACTIVE',
  featured INTEGER NOT NULL DEFAULT 0,
  views INTEGER NOT NULL DEFAULT 0,
  contact_reveals INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL,
  published_at TEXT,
  expires_at TEXT,
  updated_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_listings_status ON listings(status);
CREATE INDEX IF NOT EXISTS idx_listings_city ON listings(city);
CREATE INDEX IF NOT EXISTS idx_listings_category ON listings(category);
CREATE INDEX IF NOT EXISTS idx_listings_landlord ON listings(landlord_id);

CREATE TABLE IF NOT EXISTS listing_images (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  listing_id INTEGER NOT NULL REFERENCES listings(id) ON DELETE CASCADE,
  url TEXT NOT NULL,
  alt TEXT NOT NULL,
  sort_order INTEGER NOT NULL DEFAULT 0
);
CREATE INDEX IF NOT EXISTS idx_images_listing ON listing_images(listing_id);

CREATE TABLE IF NOT EXISTS reports (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  listing_id INTEGER NOT NULL REFERENCES listings(id) ON DELETE CASCADE,
  reason TEXT NOT NULL,
  message TEXT NOT NULL,
  reporter_email TEXT,
  status TEXT NOT NULL DEFAULT 'OPEN',
  created_at TEXT NOT NULL,
  resolved_at TEXT
);
CREATE INDEX IF NOT EXISTS idx_reports_status ON reports(status);

CREATE TABLE IF NOT EXISTS settings (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS contact_events (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  listing_id INTEGER NOT NULL,
  ip TEXT,
  created_at TEXT NOT NULL
);
`;

const SETTINGS_DEFAULTS: Record<string, string> = {
  businessName: "HyrDirekt.se",
  streetAddress: "Sveavägen 42",
  postalCode: "111 34",
  city: "Stockholm",
  region: "Stockholms län",
  country: "SE",
  supportPhone: "+46 8 123 456 78",
  supportEmail: "support@hyrdirekt.se",
  orgNumber: "559312-8470",
  defaultOgImage: "/images/apt-sodermalm.jpg",
  defaultTitle: "HyrDirekt.se – Hyr bostad, rum, butik & kontor direkt från hyresvärd",
  defaultDescription:
    "Sveriges marknadsplats för direktuthyrning: lägenheter, rum, villor, butikslokaler, kontor och lager. Kontakta hyresvärden direkt – helt utan mellanhänder.",
};

function nowIso(): string {
  return new Date().toISOString();
}

function daysAgo(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() - days);
  return d.toISOString();
}

function daysAhead(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString();
}

interface SeedListing {
  slug: string;
  landlord: number;
  title: string;
  description: string;
  category: string;
  city: string;
  district: string;
  region: string;
  postal: string;
  address: string;
  rent: number;
  size: number;
  rooms: number | null;
  floor: string | null;
  moveIn: string;
  lease: string;
  amenities: string[];
  utilities: string[];
  vat?: string;
  status?: string;
  featured?: boolean;
  views: number;
  reveals: number;
  daysOld: number;
  images: { url: string; alt: string }[];
}

const SEED_LISTINGS: SeedListing[] = [
  {
    slug: "ljus-trea-med-balkong-sodermalm-stockholm-101",
    landlord: 1,
    title: "Ljus trea med balkong på Södermalm",
    description:
      "Välkommen till en genomgående ljus trea i populära Södermalm. Lägenheten har högt i tak, originaldetaljer och ett stort fönsterparti mot en lugn innergård. Köket är nyrenoverat med gott om förvaring och plats för matbord. Balkongen vetter mot söder och rymmer både möbler och växter.\n\nHär bor du två minuter från tunnelbanan och promenadavstånd till kaféer, matvarubutiker och Nytorget. Lägenheten passar både par och familj som vill bo centralt men ändå avskilt.",
    category: "lagenhet",
    city: "Stockholm",
    district: "Södermalm",
    region: "Stockholms län",
    postal: "118 46",
    address: "Katarina Bangata 21",
    rent: 14500,
    size: 78,
    rooms: 3,
    floor: "3",
    moveIn: "omgaende",
    lease: "first",
    amenities: ["balkong", "hiss", "forrad", "tvattmaskin", "centralt", "kok"],
    utilities: ["varme", "vatten", "bredband"],
    views: 1240,
    reveals: 48,
    daysOld: 2,
    featured: true,
    images: [
      { url: "/images/apt-sodermalm.jpg", alt: "Ljus trea med balkong på Södermalm, Stockholm" },
      { url: "/images/apt-linnestaden.jpg", alt: "Kök och matplats i trean på Södermalm" },
      { url: "/images/auth-architecture.jpg", alt: "Sekelskiftsarkitektur i huset på Södermalm" },
    ],
  },
  {
    slug: "ljus-butikslokal-gatuplan-odenplan-stockholm-104",
    landlord: 1,
    title: "Ljus butikslokal i gatuplan vid Odenplan",
    description:
      "Välkommen till en mycket ljus och representativ butikslokal i direkt gatuplan ett stenkast från Odenplan. Lokalen erbjuder två generösa skyltfönster mot Odengatan med starkt fotgängarflöde hela dagen.\n\nPlanlösningen består av en öppen butiksyta i främre delen, ett avskilt kontors- eller behandlingsrum samt ett nyligen renoverat pentry och WC. Passar utmärkt för detaljhandel, showroom, ateljé eller konsultverksamhet. Hyran är exklusive moms.",
    category: "butikslokal",
    city: "Stockholm",
    district: "Vasastan",
    region: "Stockholms län",
    postal: "113 22",
    address: "Odengatan 64",
    rent: 18500,
    size: 64,
    rooms: null,
    floor: "Gatuplan",
    moveIn: "omgaende",
    lease: "commercial",
    amenities: ["skyltfonster", "gatuplan", "handikappanpassad", "centralt"],
    utilities: ["varme", "vatten", "avfall"],
    vat: "Hyra anges exklusive moms. 25 % moms tillkommer.",
    views: 862,
    reveals: 67,
    daysOld: 1,
    featured: true,
    images: [
      { url: "/images/shop-odenplan.jpg", alt: "Butikslokal i gatuplan vid Odenplan, Stockholm" },
      { url: "/images/shop-showroom.jpg", alt: "Ljus showroomyta med skyltfönster" },
      { url: "/images/shop-pentry.jpg", alt: "Pentry i butikslokalen vid Odenplan" },
      { url: "/images/office-ostermalm.jpg", alt: "Kontorsdel bakom glasparti i lokalen" },
    ],
  },
  {
    slug: "modernt-kontor-ostermalm-stockholm-107",
    landlord: 3,
    title: "Modernt kontor på Östermalm",
    description:
      "Representativt kontor om 95 kvm i välskött fastighet nära Karlaplan. Lokalen har öppen planlösning, två samtalsrum och rikligt med dagsljus från tre väderstreck. Fiber, kök och mötesplats ingår.\n\nPassar konsultbolag, advokatbyrå eller mindre byrå som vill ha ett centralt och professionellt läge med goda kommunikationer.",
    category: "kontor",
    city: "Stockholm",
    district: "Östermalm",
    region: "Stockholms län",
    postal: "114 51",
    address: "Sibyllegatan 28",
    rent: 22000,
    size: 95,
    rooms: 4,
    floor: "2",
    moveIn: "2026-01-01",
    lease: "commercial",
    amenities: ["hiss", "gatuplan", "handikappanpassad", "centralt", "kok"],
    utilities: ["varme", "vatten", "el", "bredband", "avfall"],
    vat: "Hyra exklusive moms. 25 % moms tillkommer.",
    views: 512,
    reveals: 23,
    daysOld: 4,
    featured: true,
    images: [
      { url: "/images/office-ostermalm.jpg", alt: "Modernt kontor på Östermalm, Stockholm" },
      { url: "/images/shop-showroom.jpg", alt: "Öppen kontorsyta med ljusinsläpp" },
      { url: "/images/shop-pentry.jpg", alt: "Pentry och mötesplats på kontoret" },
    ],
  },
  {
    slug: "tvaa-linnestaden-goteborg-110",
    landlord: 2,
    title: "Tvåa i Linnéstaden nära Slottskogen",
    description:
      "Charmig tvåa i äldre hus i hjärtat av Linnéstaden. Lägenheten har bevarad stuckatur, höga fönster och en funktionell planlösning med sovrum mot tyst gård. Köket är modernt men passar husets karaktär.\n\nHär bor du nära Slottskogen, Linnégatan och ett brett utbud av restauranger och butiker. Cykelavstånd till centrala Göteborg.",
    category: "lagenhet",
    city: "Göteborg",
    district: "Linnéstaden",
    region: "Västra Götalands län",
    postal: "411 29",
    address: "Kastellgatan 14",
    rent: 11800,
    size: 56,
    rooms: 2,
    floor: "2",
    moveIn: "2026-01-15",
    lease: "first",
    amenities: ["balkong", "forrad", "tvattmaskin", "centralt", "kok"],
    utilities: ["varme", "vatten", "bredband"],
    views: 734,
    reveals: 31,
    daysOld: 3,
    images: [
      { url: "/images/apt-linnestaden.jpg", alt: "Tvåa i Linnéstaden nära Slottskogen, Göteborg" },
      { url: "/images/apt-sodermalm.jpg", alt: "Ljus sällskapsyta i tvåan i Linnéstaden" },
    ],
  },
  {
    slug: "lager-studio-vastra-hamnen-malmo-113",
    landlord: 4,
    title: "Lager och studio i Västra Hamnen",
    description:
      "Öppen och flexibel lokal om 140 kvm i Västra Hamnen, perfekt som lager, studio eller lätt industri. Porten är 4,2 meter hög och det finns lastkaj med direktåtkomst. Golvet är industrinorm och elen är dimensionerad för maskiner.\n\nLokalen ligger i ett levande område med närhet till hamnen, kollektivtrafik och service. Möjlighet till parkering utanför.",
    category: "lager",
    city: "Malmö",
    district: "Västra Hamnen",
    region: "Skåne län",
    postal: "211 12",
    address: "Skeppsgatan 8",
    rent: 16900,
    size: 140,
    rooms: null,
    floor: "Bottenvåning",
    moveIn: "omgaende",
    lease: "commercial",
    amenities: ["parkering", "gatuplan", "laddplats"],
    utilities: ["el", "vatten", "avfall"],
    vat: "Hyra exklusive moms. 25 % moms tillkommer.",
    views: 431,
    reveals: 12,
    daysOld: 6,
    images: [
      { url: "/images/warehouse-malmo.jpg", alt: "Lager och studio i Västra Hamnen, Malmö" },
      { url: "/images/shop-showroom.jpg", alt: "Öppen lagerlokal med högt i tak" },
    ],
  },
  {
    slug: "radhus-kabo-uppsala-116",
    landlord: 5,
    title: "Radhus i Kåbo med trädgård",
    description:
      "Familjevänligt radhus i lugna Kåbo med solig trädgård och uteplats. Huset är fördelat på två plan med ett stort vardagsrum, öppet kök och fyra sovrum. Det finns gott om förvaring och en egen ingång.\n\nNärhet till skolor, förskolor och grönområden. Buss och cykelväg tar dig snabbt till centrala Uppsala. Garageplats finns att hyra.",
    category: "villa-radhus",
    city: "Uppsala",
    district: "Kåbo",
    region: "Uppsala län",
    postal: "752 63",
    address: "Kåbovägen 9",
    rent: 17200,
    size: 112,
    rooms: 4,
    floor: "2 plan",
    moveIn: "2026-02-01",
    lease: "first",
    amenities: ["terrass", "parkering", "husdjur", "forrad", "kok", "tvattmaskin"],
    utilities: ["varme", "vatten", "bredband"],
    views: 598,
    reveals: 27,
    daysOld: 5,
    images: [
      { url: "/images/radhus-uppsala.jpg", alt: "Radhus i Kåbo med trädgård, Uppsala" },
      { url: "/images/apt-linnestaden.jpg", alt: "Kök och matplats i radhuset i Kåbo" },
    ],
  },
  {
    slug: "moblerat-rum-kungsholmen-stockholm-119",
    landlord: 2,
    title: "Möblerat rum i kollektiv på Kungsholmen",
    description:
      "Eget möblerat rum i ett lugnt och välstädat kollektiv på Kungsholmen. Rummet rymmer 140 cm säng, skrivbord och garderob. Du delar kök, badrum och ett mysigt vardagsrum med två andra hyresgäster.\n\nAllt ingår: möbler, bredband och gemensam städning varannan vecka. Husdjur är inte tillåtna. Passar student eller yrkesarbetande som söker ett enkelt boende centralt.",
    category: "rum",
    city: "Stockholm",
    district: "Kungsholmen",
    region: "Stockholms län",
    postal: "112 24",
    address: "Fleminggatan 41",
    rent: 9500,
    size: 28,
    rooms: 1,
    floor: "4",
    moveIn: "omgaende",
    lease: "second",
    amenities: ["moblerad", "hiss", "tvattmaskin", "centralt", "kok"],
    utilities: ["varme", "vatten", "el", "bredband"],
    views: 1560,
    reveals: 74,
    daysOld: 1,
    images: [
      { url: "/images/apt-sodermalm.jpg", alt: "Möblerat rum i kollektiv på Kungsholmen, Stockholm" },
      { url: "/images/apt-linnestaden.jpg", alt: "Delat kök i kollektivet på Kungsholmen" },
    ],
  },
  {
    slug: "sekelskiftestrea-vasastan-stockholm-122",
    landlord: 1,
    title: "Sekelskiftestrea med stuckatur i Vasastan",
    description:
      "Stilsäker trea med höga tak, stuckatur och tidsenliga detaljer i Vasastan. Lägenheten har en generös sällskapsyta med biblioteksvägg, ett lugnt sovrum och ett arbetsrum. Köket är nyrenoverat med stenbänk.\n\nLäget är oslagbart: nära Odenplan, gröna ytor och ett rikt café- och restaurangliv. Förstahandskontrakt med tre års löptid.",
    category: "lagenhet",
    city: "Stockholm",
    district: "Vasastan",
    region: "Stockholms län",
    postal: "113 43",
    address: "Upplandsgatan 52",
    rent: 16800,
    size: 84,
    rooms: 3,
    floor: "4",
    moveIn: "2026-01-01",
    lease: "first",
    amenities: ["balkong", "hiss", "forrad", "kok", "centralt"],
    utilities: ["varme", "vatten", "bredband"],
    views: 921,
    reveals: 39,
    daysOld: 8,
    images: [
      { url: "/images/apt-linnestaden.jpg", alt: "Sekelskiftestrea med stuckatur i Vasastan, Stockholm" },
      { url: "/images/auth-architecture.jpg", alt: "Sekelskiftsfasad i Vasastan" },
      { url: "/images/apt-sodermalm.jpg", alt: "Sällskapsyta i trean i Vasastan" },
    ],
  },
  {
    slug: "restauranglokal-majorna-goteborg-125",
    landlord: 2,
    title: "Restauranglokal med uteservering i Majorna",
    description:
      "Fullt utrustad restauranglokal med befintlig uteservering i hjärtat av Majorna. Lokalen har öppen gästyta, komplett kök med fläkt och godkänd ventilation, bar och två WC. Inredning kan övertas efter överenskommelse.\n\nHög exponering mot gata och ett etablerat kundunderlag i området. Passar café, bistro eller take away. Alkoholtillstånd kan sökas av hyresgästen.",
    category: "restaurang",
    city: "Göteborg",
    district: "Majorna",
    region: "Västra Götalands län",
    postal: "414 62",
    address: "Karl Johansgatan 78",
    rent: 24500,
    size: 110,
    rooms: null,
    floor: "Gatuplan",
    moveIn: "2026-02-15",
    lease: "commercial",
    amenities: ["skyltfonster", "gatuplan", "handikappanpassad", "centralt"],
    utilities: ["varme", "vatten", "el", "avfall"],
    vat: "Hyra exklusive moms. Köksutrustning kan hyras separat.",
    views: 675,
    reveals: 41,
    daysOld: 7,
    images: [
      { url: "/images/shop-showroom.jpg", alt: "Restauranglokal med uteservering i Majorna, Göteborg" },
      { url: "/images/shop-pentry.jpg", alt: "Kök i restauranglokalen i Majorna" },
      { url: "/images/shop-odenplan.jpg", alt: "Gästyta och skyltfönster i restaurangen" },
    ],
  },
  {
    slug: "kontorshotell-centrala-malmo-128",
    landlord: 4,
    title: "Kontorsplats i centrala Malmö",
    description:
      "Ljus kontorsplats om 52 kvm i ett modernt kontorshotell nära Malmö Central. Hyran inkluderar möbler, fiber, städning och tillgång till mötesrum och gemensamt kök. Flexibel uppsägningstid på tre månader.\n\nPassar frilansare eller mindre team som vill ha en professionell adress utan eget ansvar för drift.",
    category: "kontor",
    city: "Malmö",
    district: "Centrum",
    region: "Skåne län",
    postal: "211 34",
    address: "Stora Nygatan 17",
    rent: 12500,
    size: 52,
    rooms: 2,
    floor: "3",
    moveIn: "omgaende",
    lease: "commercial",
    amenities: ["moblerad", "hiss", "handikappanpassad", "centralt", "kok"],
    utilities: ["varme", "vatten", "el", "bredband", "avfall"],
    vat: "Hyra exklusive moms. 25 % moms tillkommer.",
    views: 388,
    reveals: 16,
    daysOld: 10,
    images: [
      { url: "/images/office-ostermalm.jpg", alt: "Kontorsplats i centrala Malmö" },
      { url: "/images/shop-showroom.jpg", alt: "Gemensam mötesyta i kontorshotellet" },
    ],
  },
  {
    slug: "ljus-tvaa-fyrislund-uppsala-131",
    landlord: 5,
    title: "Ljus tvåa i Fyrislund, Uppsala",
    description:
      "Nyproducerad tvåa med balkong i lugna Fyrislund. Lägenheten har öppen planlösning, helkaklat badrum och fullt utrustat kök. Fastigheten har cykelrum, tvättstuga och grön innergård.\n\nNära buss, mataffär och Fyrisån. Perfekt för dig som vill ha ett modernt och energisnålt boende med enkel pendling till Uppsala centrum.",
    category: "lagenhet",
    city: "Uppsala",
    district: "Fyrislund",
    region: "Uppsala län",
    postal: "754 44",
    address: "Fyrislundsgatan 30",
    rent: 10900,
    size: 61,
    rooms: 2,
    floor: "2",
    moveIn: "2026-01-10",
    lease: "first",
    amenities: ["balkong", "hiss", "tvattmaskin", "parkering", "kok"],
    utilities: ["varme", "vatten", "bredband"],
    views: 447,
    reveals: 19,
    daysOld: 9,
    images: [
      { url: "/images/apt-sodermalm.jpg", alt: "Ljus tvåa i Fyrislund, Uppsala" },
      { url: "/images/apt-linnestaden.jpg", alt: "Kök i tvåan i Fyrislund" },
    ],
  },
  {
    slug: "butikslokal-gagatan-uppsala-134",
    landlord: 5,
    title: "Butikslokal på gågatan i Uppsala",
    description:
      "Exponerad butikslokal om 72 kvm på Uppsalas bästa gågata. Stora skyltfönster, högt i tak och en öppen butiksyta med möjlighet till kassa och lager i bakre delen. El och ventilation är anpassad för detaljhandel.\n\nLokalen passar kläder, inredning, apotek eller annan serviceverksamhet. Omgående tillträde.",
    category: "butikslokal",
    city: "Uppsala",
    district: "Centrum",
    region: "Uppsala län",
    postal: "753 20",
    address: "Drottninggatan 12",
    rent: 21000,
    size: 72,
    rooms: null,
    floor: "Gatuplan",
    moveIn: "2026-03-01",
    lease: "commercial",
    amenities: ["skyltfonster", "gatuplan", "handikappanpassad", "centralt"],
    utilities: ["varme", "vatten", "avfall"],
    vat: "Hyra exklusive moms. 25 % moms tillkommer.",
    views: 356,
    reveals: 14,
    daysOld: 11,
    images: [
      { url: "/images/shop-odenplan.jpg", alt: "Butikslokal på gågatan i Uppsala" },
      { url: "/images/shop-showroom.jpg", alt: "Butiksyta med skyltfönster i Uppsala" },
    ],
  },
  {
    slug: "uthyrd-etta-mollevangen-malmo-137",
    landlord: 4,
    title: "Etta i Möllevången nära Möllan",
    description:
      "Praktisk etta i ett av Malmös mest levande områden. Lägenheten har kokvrå, eget badrum och fönster mot lugn gård. Nära Möllevångstorget, matbutiker och kollektivtrafik.\n\nAnnonsen är markerad som uthyrd men ligger kvar som referens för hyresvärden.",
    category: "lagenhet",
    city: "Malmö",
    district: "Möllevången",
    region: "Skåne län",
    postal: "214 22",
    address: "Simrishamnsgatan 5",
    rent: 7800,
    size: 34,
    rooms: 1,
    floor: "2",
    moveIn: "omgaende",
    lease: "second",
    amenities: ["tvattmaskin", "centralt", "kok"],
    utilities: ["varme", "vatten"],
    status: "RENTED",
    views: 588,
    reveals: 33,
    daysOld: 24,
    images: [
      { url: "/images/apt-linnestaden.jpg", alt: "Etta i Möllevången, Malmö" },
    ],
  },
  {
    slug: "nyrenoverad-lagerlokal-solna-stockholm-140",
    landlord: 3,
    title: "Nyrenoverad lagerlokal i Solna",
    description:
      "Nyrenoverad lagerlokal om 130 kvm i Solna med goda transportmöjligheter. Lokalen har ny belysning, nytt golv och en stor port. Möjlighet till lastning utanför.\n\nAnnonsen väntar på granskning av moderator innan publicering.",
    category: "lager",
    city: "Stockholm",
    district: "Solna",
    region: "Stockholms län",
    postal: "171 45",
    address: "Industrivägen 22",
    rent: 19000,
    size: 130,
    rooms: null,
    floor: "Bottenvåning",
    moveIn: "omgaende",
    lease: "commercial",
    amenities: ["gatuplan", "parkering", "laddplats"],
    utilities: ["el", "vatten", "avfall"],
    vat: "Hyra exklusive moms. 25 % moms tillkommer.",
    status: "PENDING",
    views: 24,
    reveals: 1,
    daysOld: 0,
    images: [
      { url: "/images/warehouse-malmo.jpg", alt: "Nyrenoverad lagerlokal i Solna" },
    ],
  },
];

function seed(db: DB) {
  const count = db.prepare("SELECT COUNT(*) AS c FROM landlords").get() as { c: number };
  if (count.c > 0) return;

  const insertLandlord = db.prepare(
    `INSERT INTO landlords (name, email, password_hash, phone, company, banned, created_at)
     VALUES (?, ?, ?, ?, ?, 0, ?)`,
  );
  const demoHash = hashPassword("Demo1234!");
  const created = daysAgo(120);

  insertLandlord.run("Anders Lindqvist", "anders@lindqvistfastigheter.se", demoHash, "070-123 45 67", "Lindqvist Fastigheter", created);
  insertLandlord.run("Karin Eriksson", "karin@bostadsservice.se", demoHash, "073-812 90 11", "Eriksson Bostadsservice", created);
  insertLandlord.run("Nordic Work AB", "kontor@nordicwork.se", demoHash, "08-410 22 30", "Nordic Work AB", created);
  insertLandlord.run("Skåne Fastighet AB", "info@skanefastighet.se", demoHash, "040-611 22 30", "Skåne Fastighet AB", created);
  insertLandlord.run("Uppsala Hus & Mark", "uthyrning@uppsalahusmark.se", demoHash, "018-12 34 56", "Uppsala Hus & Mark AB", created);

  db.prepare(
    `INSERT INTO admin_users (name, email, password_hash, role, created_at)
     VALUES (?, ?, ?, ?, ?)`,
  ).run("Maja Sjöberg", "admin@hyrdirekt.se", hashPassword("Admin1234!"), "admin", created);

  const insertListing = db.prepare(
    `INSERT INTO listings (
      landlord_id, slug, title, description, category, city, district, region, postal_code, address,
      rent, size, rooms, floor, move_in, lease_type, amenities, utilities, vat_note,
      contact_name, contact_phone, contact_email, contact_method, status, featured,
      views, contact_reveals, created_at, published_at, expires_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
  );

  const insertImage = db.prepare(
    `INSERT INTO listing_images (listing_id, url, alt, sort_order) VALUES (?, ?, ?, ?)`,
  );

  const landlordContacts = [
    { name: "Anders Lindqvist", phone: "070-123 45 67", email: "anders@lindqvistfastigheter.se" },
    { name: "Karin Eriksson", phone: "073-812 90 11", email: "karin@bostadsservice.se" },
    { name: "Nordic Work AB", phone: "08-410 22 30", email: "kontor@nordicwork.se" },
    { name: "Skåne Fastighet AB", phone: "040-611 22 30", email: "info@skanefastighet.se" },
    { name: "Uppsala Hus & Mark", phone: "018-12 34 56", email: "uthyrning@uppsalahusmark.se" },
  ];

  const bySlug = new Map<string, number>();

  const insertAll = db.transaction(() => {
    for (const item of SEED_LISTINGS) {
      const contact = landlordContacts[item.landlord - 1];
      const createdAt = daysAgo(item.daysOld);
      const status = item.status ?? "ACTIVE";
      const expiresAt =
        status === "ACTIVE" || status === "RENTED" ? daysAhead(30 - item.daysOld) : null;
      const result = insertListing.run(
        item.landlord,
        item.slug,
        item.title,
        item.description,
        item.category,
        item.city,
        item.district,
        item.region,
        item.postal,
        item.address,
        item.rent,
        item.size,
        item.rooms,
        item.floor,
        item.moveIn,
        item.lease,
        JSON.stringify(item.amenities),
        JSON.stringify(item.utilities),
        item.vat ?? null,
        contact.name,
        contact.phone,
        contact.email,
        "phone",
        status,
        item.featured ? 1 : 0,
        item.views,
        item.reveals,
        createdAt,
        status === "ACTIVE" || status === "RENTED" ? createdAt : null,
        expiresAt,
        createdAt,
      );
      const listingId = Number(result.lastInsertRowid);
      bySlug.set(item.slug, listingId);
      item.images.forEach((img, idx) => {
        insertImage.run(listingId, img.url, img.alt, idx);
      });
    }

    const insertReport = db.prepare(
      `INSERT INTO reports (listing_id, reason, message, reporter_email, status, created_at)
       VALUES (?, ?, ?, ?, 'OPEN', ?)`,
    );
    const scamId = bySlug.get("moblerat-rum-kungsholmen-stockholm-119");
    const dupId = bySlug.get("kontorshotell-centrala-malmo-128");
    const wrongId = bySlug.get("nyrenoverad-lagerlokal-solna-stockholm-140");
    if (scamId) {
      insertReport.run(
        scamId,
        "scam",
        "Hyresvärden bad om 15 000 kr i deposition innan visning via utländskt konto.",
        "orolig.hyresgast@mail.se",
        daysAgo(0),
      );
    }
    if (dupId) {
      insertReport.run(
        dupId,
        "duplicate",
        "Samma lokal upplagd tre gånger med olika rubriker.",
        null,
        daysAgo(1),
      );
    }
    if (wrongId) {
      insertReport.run(
        wrongId,
        "wrong-category",
        "Publicerad under fel kategori, detta är en lagerlokal.",
        null,
        daysAgo(1),
      );
    }

    const insertSetting = db.prepare("INSERT OR IGNORE INTO settings (key, value) VALUES (?, ?)");
    for (const [key, value] of Object.entries(SETTINGS_DEFAULTS)) {
      insertSetting.run(key, value);
    }
  });

  insertAll();
}

const globalForDb = globalThis as unknown as { __hyrdirektDb?: DB };

export function getDb(): DB {
  if (globalForDb.__hyrdirektDb) return globalForDb.__hyrdirektDb;

  const file = process.env.DATABASE_PATH || path.join(process.cwd(), "data", "hyrdirekt.db");
  mkdirSync(path.dirname(file), { recursive: true });
  const db = new Database(file);
  db.pragma("journal_mode = WAL");
  db.pragma("foreign_keys = ON");
  db.exec(SCHEMA);

  const insertSetting = db.prepare("INSERT OR IGNORE INTO settings (key, value) VALUES (?, ?)");
  for (const [key, value] of Object.entries(SETTINGS_DEFAULTS)) {
    insertSetting.run(key, value);
  }

  seed(db);

  globalForDb.__hyrdirektDb = db;
  return db;
}

export function nowIsoString(): string {
  return nowIso();
}

export { SETTINGS_DEFAULTS };
