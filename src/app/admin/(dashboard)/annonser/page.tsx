import Link from "next/link";
import { getLang } from "@/lib/auth";
import { getAdminListings } from "@/lib/queries";
import { AdminListingsTable } from "@/components/admin/AdminListingsTable";

const FILTERS = [
  { key: "", label: "Alla" },
  { key: "PENDING", label: "Väntar granskning" },
  { key: "ACTIVE", label: "Aktiva" },
  { key: "REPORTED", label: "Anmälda" },
  { key: "RENTED", label: "Uthyrd" },
  { key: "HIDDEN", label: "Dolda" },
  { key: "EXPIRED", label: "Utgångna" },
];

export default async function AdminListingsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; q?: string }>;
}) {
  const { status = "", q = "" } = await searchParams;
  const lang = await getLang();
  const listings = getAdminListings(status || undefined, q || undefined);

  return (
    <div className="flex flex-col gap-5">
      <header className="flex flex-col gap-1">
        <h1 className="font-headline text-headline-lg text-on-surface">Annonser</h1>
        <p className="font-body text-body-md text-on-surface-variant">
          Publicera, dölj, markera som utvald eller radera annonser. {listings.length} annonser i urvalet.
        </p>
      </header>

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <nav aria-label="Filtrera annonser" className="flex flex-wrap items-center gap-1.5">
          {FILTERS.map((filter) => {
            const active = (status || "") === filter.key;
            const href = filter.key
              ? `/admin/annonser?status=${filter.key}${q ? `&q=${encodeURIComponent(q)}` : ""}`
              : `/admin/annonser${q ? `?q=${encodeURIComponent(q)}` : ""}`;
            return (
              <Link
                key={filter.key || "all"}
                href={href}
                className={`px-3 py-1.5 rounded-full border font-label text-label-md ${
                  active
                    ? "border-primary bg-primary text-on-primary"
                    : "border-outline-variant bg-surface-container-lowest text-on-surface-variant hover:border-primary"
                }`}
              >
                {filter.label}
              </Link>
            );
          })}
        </nav>

        <form action="/admin/annonser" method="get" className="flex items-center gap-2">
          {status ? <input type="hidden" name="status" value={status} /> : null}
          <label htmlFor="admin-q" className="sr-only">
            Sök annons
          </label>
          <div className="relative flex items-center">
            <span className="material-symbols-outlined absolute left-2.5 text-on-surface-variant text-[18px]" aria-hidden="true">
              search
            </span>
            <input
              id="admin-q"
              name="q"
              defaultValue={q}
              placeholder="Sök rubrik, stad, e-post…"
              className="min-h-[40px] w-full md:w-64 rounded border-outline-variant bg-surface-container-lowest font-body text-body-md pl-8 pr-3 focus:border-primary focus:ring-primary"
            />
          </div>
          <button
            type="submit"
            className="min-h-[40px] px-3 rounded bg-primary text-on-primary font-label text-label-md"
          >
            Sök
          </button>
        </form>
      </div>

      {q ? (
        <p className="font-body text-label-md text-on-surface-variant">
          Sökresultat för <span className="font-label text-on-surface">”{q}”</span>{" "}
          <Link href={`/admin/annonser${status ? `?status=${status}` : ""}`} className="text-primary hover:underline">
            Rensa
          </Link>
        </p>
      ) : null}

      <AdminListingsTable listings={listings} lang={lang} />
    </div>
  );
}
