import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getLang, getSessionLandlord } from "@/lib/auth";
import { getDict } from "@/lib/i18n";
import { buildMetadata } from "@/lib/seo";
import { CreateListingForm } from "@/components/CreateListingForm";

export async function generateMetadata(): Promise<Metadata> {
  const lang = await getLang();
  return buildMetadata({
    lang,
    title: lang === "sv" ? "Lägg upp gratis annons | HyrDirekt.se" : "Post a free listing | HyrDirekt.se",
    description:
      lang === "sv"
        ? "Lägg upp din bostad eller lokal gratis på under tre minuter. Direktkontakt med hyresgäster, inga mellanhänder eller avgifter."
        : "Post your home or commercial space for free in under three minutes. Direct contact with tenants, no middlemen or fees.",
    path: "/skapa-annons",
    noindex: true,
  });
}

export default async function CreateListingPage() {
  const landlord = await getSessionLandlord();
  if (!landlord) {
    redirect("/logga-in?next=/skapa-annons");
  }

  const lang = await getLang();
  const dict = getDict(lang);

  return (
    <div className="max-w-7xl mx-auto px-4 md:px-6 py-6 md:py-10">
      <header className="flex flex-col gap-1 mb-6">
        <h1 className="font-headline text-headline-lg text-on-surface">{dict.create.title}</h1>
        <p className="font-body text-body-md text-on-surface-variant">{dict.create.subtitle}</p>
      </header>
      <CreateListingForm
        lang={lang}
        defaultContact={{ name: landlord.name, email: landlord.email, phone: landlord.phone }}
      />
    </div>
  );
}
