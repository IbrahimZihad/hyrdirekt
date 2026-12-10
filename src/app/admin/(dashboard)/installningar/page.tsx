import { getSettings } from "@/lib/queries";
import { AdminSettingsForm } from "@/components/admin/AdminSettingsForm";

export default async function AdminSettingsPage() {
  const settings = getSettings();

  return (
    <div className="flex flex-col gap-5">
      <header className="flex flex-col gap-1">
        <h1 className="font-headline text-headline-lg text-on-surface">Inställningar</h1>
        <p className="font-body text-body-md text-on-surface-variant">
          Uppdatera företagets NAP-uppgifter och standardvärden för SEO. Ändringarna slår igenom i sidfot,
          kontaktinformation och strukturerad data.
        </p>
      </header>

      <AdminSettingsForm initial={settings} />
    </div>
  );
}
