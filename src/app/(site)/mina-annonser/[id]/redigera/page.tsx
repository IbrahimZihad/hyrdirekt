import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { getLang, getSessionLandlord } from "@/lib/auth";
import { getDict } from "@/lib/i18n";
import { getListingById } from "@/lib/queries";
import { buildMetadata } from "@/lib/seo";
import { CreateListingForm } from "@/components/CreateListingForm";

export async function generateMetadata(): Promise<Metadata> {
  const lang = await getLang();
  return buildMetadata({
    lang,
    title: lang === "sv" ? "Redigera annons | HyrDirekt.se" : "Edit listing | HyrDirekt.se",
    description:
      lang === "sv" ? "Redigera din annons på HyrDirekt.se." : "Edit your listing on HyrDirekt.se.",
    path: "/mina-annonser",
    noindex: true,
  });
}

export default async function EditListingPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const landlord = await getSessionLandlord();
  if (!landlord) redirect("/logga-in?next=/mina-annonser");

  const listingId = Number(id);
  if (!Number.isInteger(listingId) || listingId <= 0) notFound();
  const listing = getListingById(listingId);
  if (!listing || listing.landlordId !== landlord.id) notFound();

  const lang = await getLang();
  const dict = getDict(lang);

  return (
    <div className="max-w-7xl mx-auto px-4 md:px-6 py-6 md:py-10">
      <header className="flex flex-col gap-2 mb-6">
        <Link
          href="/mina-annonser"
          className="font-label text-label-md text-primary hover:underline inline-flex items-center gap-1 w-fit"
        >
          <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
            arrow_back
          </span>
          {dict.dashboard.title}
        </Link>
        <h1 className="font-headline text-headline-lg text-on-surface">{dict.dashboard.editTitle}</h1>
        <p className="font-body text-body-md text-on-surface-variant line-clamp-1">{listing.title}</p>
      </header>
      <CreateListingForm
        lang={lang}
        mode="edit"
        initial={listing}
        defaultContact={{ name: landlord.name, email: landlord.email, phone: landlord.phone }}
      />
    </div>
  );
}
