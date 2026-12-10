import { getLang, getSessionLandlord } from "@/lib/auth";
import { getSettings } from "@/lib/queries";
import { MobileBottomNav } from "@/components/MobileBottomNav";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const [lang, landlord] = await Promise.all([getLang(), getSessionLandlord()]);
  const settings = getSettings();

  return (
    <div className="min-h-screen flex flex-col bg-surface">
      <SiteHeader
        lang={lang}
        user={landlord ? { name: landlord.name, company: landlord.company } : null}
      />
      <main className="flex-1">{children}</main>
      <SiteFooter lang={lang} settings={settings} />
      <MobileBottomNav lang={lang} />
    </div>
  );
}
