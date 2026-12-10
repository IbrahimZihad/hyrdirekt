import type { Metadata } from "next";
import Link from "next/link";
import { getLang } from "@/lib/auth";
import { getDict } from "@/lib/i18n";
import { buildMetadata } from "@/lib/seo";
import { ForgotPasswordForm } from "@/components/ForgotPasswordForm";

export async function generateMetadata(): Promise<Metadata> {
  const lang = await getLang();
  return buildMetadata({
    lang,
    title: lang === "sv" ? "Glömt lösenord | HyrDirekt.se" : "Forgot password | HyrDirekt.se",
    description:
      lang === "sv"
        ? "Begär en länk för att återställa lösenordet till ditt HyrDirekt.se-konto."
        : "Request a link to reset the password for your HyrDirekt.se account.",
    path: "/glomt-losenord",
    noindex: true,
  });
}

export default async function ForgotPage() {
  const lang = await getLang();
  const dict = getDict(lang);

  return (
    <div className="max-w-md mx-auto px-4 py-12 md:py-20">
      <div className="bg-surface-container-lowest border border-outline-variant rounded-md p-6 md:p-8 flex flex-col gap-5">
        <div className="flex flex-col gap-1">
          <h1 className="font-headline text-headline-md text-on-surface">{dict.auth.resetTitle}</h1>
          <p className="font-body text-body-md text-on-surface-variant">{dict.auth.resetText}</p>
        </div>
        <ForgotPasswordForm lang={lang} />
        <div className="border-t border-outline-variant pt-4">
          <p className="font-body text-label-sm text-on-surface-variant">
            {lang === "sv" ? "Har du inget konto?" : "Don't have an account?"}{" "}
            <Link href="/registrera" className="text-primary hover:underline">
              {dict.auth.registerLink}
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
