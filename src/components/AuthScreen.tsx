import Image from "next/image";
import Link from "next/link";
import { getDict } from "@/lib/i18n";
import { Logo } from "@/components/Logo";
import { AuthForm } from "@/components/AuthForm";

export function AuthScreen({ mode, lang }: { mode: "login" | "register"; lang: "sv" | "en" }) {
  const dict = getDict(lang);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 min-h-[calc(100vh-8rem)]">
      <section className="relative hidden lg:block">
        <Image
          src="/images/auth-architecture.jpg"
          alt={lang === "sv" ? "Sekelskiftsarkitektur i Stockholm" : "Period architecture in Stockholm"}
          fill
          priority
          sizes="50vw"
          className="object-cover"
        />
        <div className="absolute inset-0 bg-primary/75" aria-hidden="true" />
        <div className="relative h-full flex flex-col justify-between p-10 text-on-primary">
          <Link href="/" className="flex items-center gap-2.5 w-fit">
            <Logo size={26} />
            <span className="font-headline text-title-lg">HyrDirekt.se</span>
          </Link>
          <div className="flex flex-col gap-6 max-w-md">
            <h2 className="font-headline text-headline-lg text-balance">{dict.auth.loginTitle}</h2>
            <ul className="flex flex-col gap-3">
              {[dict.auth.benefit1, dict.auth.benefit2, dict.auth.benefit3].map((benefit) => (
                <li key={benefit} className="flex items-center gap-2.5 font-body text-body-lg">
                  <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                    check_circle
                  </span>
                  {benefit}
                </li>
              ))}
            </ul>
          </div>
          <p className="font-body text-label-sm text-primary-container">{dict.common.gdpr}</p>
        </div>
      </section>

      <section className="flex items-center justify-center px-4 md:px-8 py-10 bg-surface-container-lowest">
        <div className="w-full max-w-md">
          <div className="lg:hidden mb-6 flex flex-col items-start gap-2">
            <h2 className="font-headline text-headline-md text-on-surface">{dict.auth.loginTitle}</h2>
            <p className="font-body text-body-md text-on-surface-variant">{dict.auth.benefit1} • {dict.auth.benefit2}</p>
          </div>
          <AuthForm lang={lang} mode={mode} />
        </div>
      </section>
    </div>
  );
}
