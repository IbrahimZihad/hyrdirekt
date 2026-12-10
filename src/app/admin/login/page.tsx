import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getSessionAdmin } from "@/lib/auth";
import { AdminLoginForm } from "@/components/admin/AdminLoginForm";
import { Logo } from "@/components/Logo";

export const metadata: Metadata = {
  title: "Admininloggning | HyrDirekt.se",
  robots: { index: false, follow: false },
};

export default async function AdminLoginPage() {
  const admin = await getSessionAdmin();
  if (admin) redirect("/admin");

  return (
    <div className="min-h-screen bg-dark-slate flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-sm flex flex-col gap-6">
        <div className="flex flex-col items-center gap-2 text-on-dark-slate">
          <Logo size={40} />
          <span className="font-headline text-title-lg">HyrDirekt.se</span>
          <span className="font-label text-label-sm uppercase tracking-wide text-on-dark-slate-muted">
            Modereringspanel
          </span>
        </div>

        <div className="bg-dark-slate-container border border-dark-slate-container rounded-md p-6 flex flex-col gap-5 shadow-xl">
          <div className="flex flex-col gap-1">
            <h1 className="font-headline text-title-lg text-on-dark-slate">Logga in</h1>
            <p className="font-body text-label-md text-on-dark-slate-muted">
              Endast för behörig personal. Alla åtgärder loggas.
            </p>
          </div>
          <AdminLoginForm />
        </div>

        <p className="font-body text-label-sm text-on-dark-slate-muted text-center">
          Tillbaka till{" "}
          <Link href="/" className="text-on-dark-slate hover:underline">
            hyrdirekt.se
          </Link>
        </p>
      </div>
    </div>
  );
}
