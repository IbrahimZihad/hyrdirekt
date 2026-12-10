import type { Metadata } from "next";
import { getLang } from "@/lib/auth";
import { buildMetadata } from "@/lib/seo";
import { AuthScreen } from "@/components/AuthScreen";

export async function generateMetadata(): Promise<Metadata> {
  const lang = await getLang();
  return buildMetadata({
    lang,
    title: lang === "sv" ? "Skapa konto | HyrDirekt.se" : "Create account | HyrDirekt.se",
    description:
      lang === "sv"
        ? "Skapa ett gratis konto på HyrDirekt.se och lägg upp din bostad eller lokal för uthyrning direkt från hyresvärd."
        : "Create a free HyrDirekt.se account and list your home or commercial space for rent directly from the landlord.",
    path: "/registrera",
    noindex: true,
  });
}

export default async function RegisterPage() {
  const lang = await getLang();
  return <AuthScreen mode="register" lang={lang} />;
}
