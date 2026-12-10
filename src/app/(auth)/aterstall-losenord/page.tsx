import type { Metadata } from "next";
import Link from "next/link";
import { getLang } from "@/lib/auth";
import { getDict } from "@/lib/i18n";
import { buildMetadata } from "@/lib/seo";
import { ResetPasswordForm } from "@/components/ResetPasswordForm";

export async function generateMetadata(): Promise<Metadata> {
  const lang = await getLang();
  return buildMetadata({
    lang,
    title: lang === "sv" ? "Välj nytt lösenord | HyrDirekt.se" : "Choose a new password | HyrDirekt.se",
    description:
      lang === "sv" ? "Välj ett nytt lösenord för ditt HyrDirekt.se-konto." : "Choose a new password for your HyrDirekt.se account.",
    path: "/aterstall-losenord",
    noindex: true,
  });
}

export default async function ResetPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>;
}) {
  const { token } = await searchParams;
  const lang = await getLang();
  const dict = getDict(lang);

  return (
    <div className="max-w-md mx-auto px-4 py-12 md:py-20">
      <div className="bg-surface-container-lowest border border-outline-variant rounded-md p-6 md:p-8 flex flex-col gap-5">
        <div className="flex flex-col gap-1">
          <h1 className="font-headline text-headline-md text-on-surface">{dict.auth.resetPasswordTitle}</h1>
          <p className="font-body text-body-md text-on-surface-variant">
            {lang === "sv"
              ? "Välj ett nytt lösenord med minst 8 tecken. Alla andra sessioner loggas ut."
              : "Choose a new password with at least 8 characters. All other sessions will be logged out."}
          </p>
        </div>

        {token ? (
          <ResetPasswordForm lang={lang} token={token} />
        ) : (
          <div className="flex flex-col gap-3">
            <p className="font-body text-body-md text-error">
              {lang === "sv"
                ? "Länken saknar en giltig token. Begär en ny återställningslänk."
                : "The link is missing a valid token. Request a new reset link."}
            </p>
            <Link
              href="/glomt-losenord"
              className="min-h-[44px] inline-flex items-center justify-center rounded bg-primary text-on-primary font-label text-label-lg"
            >
              {dict.auth.resetTitle}
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
