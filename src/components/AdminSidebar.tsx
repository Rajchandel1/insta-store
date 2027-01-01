"use client";

import { useRouter } from "next/navigation";
import { adminApi } from "@/lib/admin-api";
import { notify } from "@/lib/feedback";

export type AdminSection = "overview" | "stores" | "products" | "orders";

const sections: { id: AdminSection; label: string }[] = [
  { id: "overview", label: "Overview" },
  { id: "stores", label: "Shops" },
  { id: "products", label: "Products" },
  { id: "orders", label: "Orders" },
];

export default function AdminSidebar({
  activeSection,
  onSectionChange,
}: {
  activeSection: AdminSection;
  onSectionChange?: (section: AdminSection) => void;
}) {
  const router = useRouter();

  async function signOut() {
    try {
      await adminApi("/api/admin/logout", { method: "POST" });
      router.refresh();
    } catch (reason) {
      notify(reason instanceof Error ? reason.message : "Unable to sign out", "error");
    }
  }

  function navigate(section: AdminSection) {
    if (onSectionChange) onSectionChange(section);
    else router.push(`/admin-ar?section=${section}`);
  }

  return <>
    <aside className="fixed left-0 top-0 z-40 hidden h-screen w-64 flex-col border-r border-ink/5 bg-white/60 p-5 backdrop-blur lg:flex">
      <div className="flex min-w-0 items-center gap-2">
        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-ink text-cream">
          <span className="font-display text-xl">A</span>
        </span>
        <span className="truncate font-display text-xl">Arrlo admin</span>
      </div>
      <button className="btn-outline mt-4 px-3 py-2" onClick={signOut}>Sign out</button>
      <nav className="mt-8 space-y-1" aria-label="Admin sections">
        {sections.map((item) => (
          <button
            key={item.id}
            type="button"
            aria-current={activeSection === item.id ? "page" : undefined}
            onClick={() => navigate(item.id)}
            className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm transition ${activeSection === item.id ? "bg-ink text-cream" : "text-ink/70 hover:bg-ink/5"}`}
          >
            <AdminSectionIcon section={item.id} />
            {item.label}
          </button>
        ))}
      </nav>
    </aside>

    <header className="sticky top-0 z-30 flex items-center justify-between border-b border-ink/5 bg-cream/80 px-5 py-3 backdrop-blur lg:hidden">
      <div className="flex min-w-0 items-center gap-2">
        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-ink text-cream">
          <span className="font-display text-xl">A</span>
        </span>
        <span className="truncate font-display text-xl">Arrlo admin</span>
      </div>
      <button className="btn-outline px-3 py-2" onClick={signOut}>Sign out</button>
    </header>

    <nav className="dashboard-mobile-nav fixed bottom-3 left-1/2 z-40 flex w-[94%] max-w-md -translate-x-1/2 items-center justify-between rounded-3xl bg-ink p-2 text-cream shadow-glow lg:hidden" aria-label="Admin sections">
      {sections.map((item) => (
        <button
          key={item.id}
          type="button"
          aria-current={activeSection === item.id ? "page" : undefined}
          onClick={() => navigate(item.id)}
          className={`flex min-w-0 flex-1 flex-col items-center gap-1 rounded-xl px-1 py-2 text-[10px] transition ${activeSection === item.id ? "bg-white/15 text-cream" : "text-cream/70"}`}
        >
          <AdminSectionIcon section={item.id} />
          <span>{item.label}</span>
        </button>
      ))}
    </nav>
  </>;
}

function AdminSectionIcon({ section }: { section: AdminSection }) {
  return (
    <svg aria-hidden="true" className="h-5 w-5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      {section === "overview" && <>
        <rect x="3.5" y="3.5" width="7" height="7" rx="1.5" />
        <rect x="13.5" y="3.5" width="7" height="7" rx="1.5" />
        <rect x="3.5" y="13.5" width="7" height="7" rx="1.5" />
        <rect x="13.5" y="13.5" width="7" height="7" rx="1.5" />
      </>}
      {section === "stores" && <>
        <path d="M3 10h18l-1.5-6h-15L3 10Z" />
        <path d="M4 10v10h16V10M9 20v-6h6v6" />
      </>}
      {section === "products" && <>
        <path d="m12 3 8.5 4.5v9L12 21l-8.5-4.5v-9L12 3Z" />
        <path d="m3.8 7.7 8.2 4.5 8.2-4.5M12 12.2V21" />
      </>}
      {section === "orders" && <>
        <rect x="5" y="4.5" width="14" height="16" rx="2" />
        <path d="M9 4.5V3h6v1.5M9 10h6M9 14h6M9 18h3" />
      </>}
    </svg>
  );
}
