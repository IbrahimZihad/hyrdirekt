"use client";

import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";

export function AdminLogoutButton() {
  const router = useRouter();
  const pathname = usePathname();
  const [loading, setLoading] = useState(false);

  if (pathname.startsWith("/admin/login")) return null;

  async function logout() {
    setLoading(true);
    await fetch("/api/admin/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  }

  return (
    <button
      type="button"
      onClick={logout}
      disabled={loading}
      className="inline-flex items-center gap-1.5 px-3 py-2 rounded border border-dark-slate-container text-on-dark-slate-muted hover:text-on-dark-slate hover:bg-dark-slate-container font-label text-label-md disabled:opacity-60"
    >
      <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
        logout
      </span>
      Logga ut
    </button>
  );
}
