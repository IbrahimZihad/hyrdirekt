import { getLang } from "@/lib/auth";
import { getReports } from "@/lib/queries";
import { AdminReportsList } from "@/components/admin/AdminReportsList";

export default async function AdminReportsPage() {
  const lang = await getLang();
  const reports = getReports();
  const open = reports.filter((r) => r.status === "OPEN");
  const closed = reports.filter((r) => r.status !== "OPEN");

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col gap-1">
        <h1 className="font-headline text-headline-lg text-on-surface">Rapporterade annonser</h1>
        <p className="font-body text-body-md text-on-surface-variant">
          Granska anmälningar om bluff, dubbletter och olämpligt innehåll. {open.length} öppna rapporter.
        </p>
      </header>

      <section className="flex flex-col gap-3">
        <h2 className="font-headline text-title-lg text-on-surface">Öppna rapporter</h2>
        <AdminReportsList reports={open} lang={lang} />
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="font-headline text-title-lg text-on-surface">Hanterade rapporter</h2>
        <AdminReportsList reports={closed} lang={lang} />
      </section>
    </div>
  );
}
