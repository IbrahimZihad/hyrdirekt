import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getSessionAdmin } from "@/lib/auth";
import { getAdminStats } from "@/lib/queries";
import { AdminNav } from "@/components/admin/AdminNav";
import { AdminLogoutButton } from "@/components/admin/AdminLogoutButton";
import { Logo } from "@/components/Logo";

export const metadata: Metadata = {
  title: "Admin | HyrDirekt.se",
  robots: { index: false, follow: false },
};

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const admin = await getSessionAdmin();
  if (!admin) redirect("/admin/login");

  const stats = getAdminStats();

  return (
    <div className="min-h-screen bg-surface-container-low flex flex-col md:flex-row">
      <aside className="md:w-64 shrink-0 bg-dark-slate text-on-dark-slate flex flex-col md:min-h-screen md:sticky md:top-0">
        <div className="px-5 py-4 border-b border-dark-slate-container flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Logo size={26} />
            <div className="flex flex-col leading-tight">
              <span className="font-headline text-title-md">HyrDirekt.se</span>
              <span className="font-label text-label-sm text-on-dark-slate-muted uppercase tracking-wide">
                Admin
              </span>
            </div>
          </div>
          <div className="md:hidden">
            <AdminLogoutButton />
          </div>
        </div>

        <div className="flex-1 py-3 overflow-x-auto md:overflow-visible">
          <div className="hidden md:block">
            <AdminNav openReports={stats.openReports} />
          </div>
          <div className="md:hidden px-2 min-w-max">
            <AdminNav openReports={stats.openReports} />
          </div>
        </div>

        <div className="hidden md:flex flex-col gap-2 px-5 py-4 border-t border-dark-slate-container">
          <span className="font-label text-label-sm text-on-dark-slate-muted">Inloggad som</span>
          <span className="font-label text-label-md text-on-dark-slate truncate">{admin.name}</span>
          <span className="font-body text-label-sm text-on-dark-slate-muted truncate">{admin.email}</span>
          <AdminLogoutButton />
        </div>
      </aside>

      <div className="flex-1 min-w-0">
        <div className="max-w-6xl mx-auto px-4 md:px-6 py-5 md:py-8">{children}</div>
      </div>
    </div>
  );
}
