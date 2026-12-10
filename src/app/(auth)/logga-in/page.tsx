import type { Metadata } from "next";
import { getLang } from "@/lib/auth";
import { buildMetadata } from "@/lib/seo";
import { AuthScreen } from "@/components/AuthScreen";

export async function generateMetadata(): Promise<Metadata> {
  const lang = await getLang();
  return buildMetadata({
    lang,
    title: lang === "sv" ? "Logga in | HyrDirekt.se" : "Log in | HyrDirekt.se",
    description:
      lang === "sv"
        ? "Logga in på HyrDirekt.se för att hantera dina annonser, se visningar och uppdatera kontaktuppgifter."
        : "Log in to HyrDirekt.se to manage your listings, track views and update contact details.",
    path: "/logga-in",
    noindex: true,
  });
}

export default async function LoginPage() {
  const lang = await getLang();
  return <AuthScreen mode="login" lang={lang} />;
}
