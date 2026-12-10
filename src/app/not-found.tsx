import Link from "next/link";
import { getLang } from "@/lib/auth";
import { getDict } from "@/lib/i18n";
import { Logo } from "@/components/Logo";

export default async function NotFound() {
  const lang = await getLang();
  const dict = getDict(lang);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-4 bg-surface px-6 text-center">
      <Link href="/" className="flex items-center gap-2.5 mb-2">
        <Logo size={32} />
        <span className="font-headline text-title-lg text-on-surface">HyrDirekt.se</span>
      </Link>
      <p className="font-headline text-display-lg text-primary tabular-nums">404</p>
      <h1 className="font-headline text-headline-md text-on-surface">
        {lang === "sv" ? "Sidan hittades inte" : "Page not found"}
      </h1>
      <p className="font-body text-body-md text-on-surface-variant max-w-md">
        {lang === "sv"
          ? "Sidan du letar efter finns inte eller har flyttats. Gå tillbaka till startsidan eller sök bland alla annonser."
          : "The page you are looking for does not exist or has moved. Go back to the homepage or search all listings."}
      </p>
      <div className="flex flex-wrap items-center justify-center gap-3 mt-2">
        <Link
          href="/"
          className="px-4 py-2 rounded bg-primary text-on-primary font-label text-label-lg"
        >
          {lang === "sv" ? "Till startsidan" : "Go to homepage"}
        </Link>
        <Link
          href="/annonser"
          className="px-4 py-2 rounded border border-outline-variant bg-surface-container-lowest text-on-surface font-label text-label-lg"
        >
          {dict.nav.all}
        </Link>
      </div>
    </div>
  );
}
