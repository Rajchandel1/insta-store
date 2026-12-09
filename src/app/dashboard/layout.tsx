<<<<<<< HEAD
import {auth} from "@/server/auth/config";
import {readSeller} from "@/server/services/stores";
import {redirect} from "next/navigation";
import ClientLayout from "./ClientLayout";
import StoreGate from "@/components/StoreGate";
import type {Store} from "@/lib/store";
export default async function Layout({children}:{children:React.ReactNode}){const session=await auth();const id=(session?.user as {id?:string}|undefined)?.id;if(!id)redirect("/signin");const store=await readSeller(id);if(!store)redirect("/onboarding/shop");if(!store.published)redirect("/onboarding/theme");return <StoreGate initial={store as unknown as Store|null}><ClientLayout>{children}</ClientLayout></StoreGate>;}
=======
"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { loadStore, type Store } from "@/lib/store";
import { fireNotification, getNotifyPref, notifyPermission, playChime, requestNotify, setNotifyPref } from "@/lib/notify";

const TABS = [
  { href: "/dashboard", label: "Home", icon: HomeIcon },
  { href: "/dashboard/orders", label: "Orders", icon: OrdersIcon },
  { href: "/dashboard/products", label: "Products", icon: BoxIcon },
  { href: "/dashboard/settings", label: "Settings", icon: GearIcon },
];

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const path = usePathname() || "";
  const router = useRouter();
  const [store, setStore] = useState<Store | null>(null);
  const [askNotify, setAskNotify] = useState(false);
  const lastOrderCount = useRef<number>(-1);
  const [toast, setToast] = useState<{ title: string; body: string } | null>(null);

  useEffect(() => {
    const s = loadStore();
    if (!s) { router.replace("/onboarding/shop"); return; }
    setStore(s);
    lastOrderCount.current = s.orders.length;

    const perm = notifyPermission();
    const pref = getNotifyPref();
    if (perm === "default" && !pref) setAskNotify(true);

    const onChange = () => {
      const next = loadStore();
      if (!next) return;
      // Detect new order
      if (next.orders.length > lastOrderCount.current && lastOrderCount.current !== -1) {
        const newest = next.orders[0];
        if (newest) {
          fireNotification(`New order · ${next.name}`, `${newest.customer.name} · ${newest.productName} × ${newest.qty} · ${next.currency}${newest.total}`);
          playChime();
          setToast({ title: "✨ New order!", body: `${newest.customer.name} · ${newest.productName}` });
          setTimeout(() => setToast(null), 4200);
        }
      }
      lastOrderCount.current = next.orders.length;
      setStore(next);
    };
    window.addEventListener("lume:store:change", onChange);
    // Also listen across tabs
    window.addEventListener("storage", onChange);
    return () => {
      window.removeEventListener("lume:store:change", onChange);
      window.removeEventListener("storage", onChange);
    };
  }, [router]);

  async function enableNotify() {
    await requestNotify();
    setAskNotify(false);
  }
  function dismissNotify() {
    setNotifyPref("denied"); setAskNotify(false);
  }

  if (!store) return null;

  return (
    <div className="min-h-screen bg-cream text-ink">
      {/* Side nav (desktop) */}
      <aside className="fixed left-0 top-0 hidden h-screen w-64 flex-col border-r border-ink/5 bg-white/60 p-5 backdrop-blur lg:flex">
        <Link href="/" className="flex items-center gap-2">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-ink text-cream">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="M12 2C9 6 6 8 6 13a6 6 0 0012 0c0-5-3-7-6-11z" fill="currentColor" /></svg>
          </span>
          <span className="font-display text-xl">Lumé</span>
        </Link>
        <nav className="mt-8 space-y-1">
          {TABS.map((t) => {
            const active = path === t.href || (t.href !== "/dashboard" && path.startsWith(t.href));
            return (
              <Link key={t.href} href={t.href} className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition ${active ? "bg-ink text-cream" : "text-ink/70 hover:bg-ink/5"}`}>
                <t.icon /> {t.label}
              </Link>
            );
          })}
        </nav>
        <div className="mt-auto rounded-2xl bg-gradient-to-br from-royal-100 to-royal-200 p-4">
          <div className="text-xs uppercase tracking-wider text-royal-700">Your store</div>
          <div className="mt-1 truncate font-display text-lg">{store.name}</div>
          <Link href={`/${store.slug}`} className="mt-2 inline-flex items-center gap-1 text-xs text-royal-800 underline">View live →</Link>
        </div>
      </aside>

      {/* Top bar (mobile) */}
      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-ink/5 bg-cream/80 px-5 py-4 backdrop-blur lg:hidden">
        <div className="flex items-center gap-2">
          <span className="grid h-8 w-8 place-items-center overflow-hidden rounded-lg bg-ink text-cream text-sm">
            {store.logoUrl ? <img src={store.logoUrl} alt="" className="h-full w-full object-cover" /> : store.logo}
          </span>
          <div>
            <div className="text-xs text-ink/50">Store</div>
            <div className="-mt-0.5 truncate font-display text-base">{store.name}</div>
          </div>
        </div>
        <Link href={`/${store.slug}`} className="text-xs font-medium text-royal-700">View live →</Link>
      </header>

      {askNotify && (
        <div className="mx-5 mt-4 flex flex-wrap items-center gap-3 rounded-2xl border border-royal-200 bg-royal-50 p-3 text-sm text-royal-900 sm:mx-8 lg:ml-72 lg:mr-10">
          <span className="text-lg">🔔</span>
          <div className="flex-1 min-w-[160px]">
            <div className="font-semibold">Enable order notifications</div>
            <div className="text-xs text-royal-900/70">Get a browser ping the second a buyer orders.</div>
          </div>
          <button onClick={enableNotify} className="rounded-full bg-royal-700 px-3 py-1.5 text-xs text-white">Enable</button>
          <button onClick={dismissNotify} className="text-xs text-royal-900/60">Not now</button>
        </div>
      )}

      <main className="px-5 pb-28 pt-6 sm:px-8 lg:ml-64 lg:px-10 lg:pb-12 lg:pt-8">{children}</main>

      {/* Bottom nav (mobile) */}
      <nav className="fixed bottom-3 left-1/2 z-40 flex w-[94%] max-w-md -translate-x-1/2 items-center justify-between rounded-3xl bg-ink p-2 text-cream shadow-glow lg:hidden">
        {TABS.map((t) => {
          const active = path === t.href || (t.href !== "/dashboard" && path.startsWith(t.href));
          return (
            <Link key={t.href} href={t.href} className={`flex flex-1 flex-col items-center gap-1 rounded-2xl py-2 text-[10px] transition ${active ? "bg-cream text-ink" : "text-cream/70"}`}>
              <t.icon /> {t.label}
            </Link>
          );
        })}
      </nav>

      {/* Order toast */}
      {toast && (
        <div className="toast-in fixed bottom-24 left-1/2 z-50 flex w-[94%] max-w-sm -translate-x-1/2 items-center gap-3 rounded-2xl bg-ink p-4 text-cream shadow-glow lg:bottom-6 lg:left-auto lg:right-6 lg:translate-x-0">
          <span className="grid h-10 w-10 place-items-center rounded-full bg-emerald-500/20 text-emerald-300">✓</span>
          <div className="min-w-0">
            <div className="font-semibold">{toast.title}</div>
            <div className="truncate text-xs text-cream/70">{toast.body}</div>
          </div>
          <Link href="/dashboard/orders" className="ml-auto rounded-full bg-cream/10 px-3 py-1.5 text-xs hover:bg-cream/20">View</Link>
        </div>
      )}
    </div>
  );
}

function HomeIcon() { return <svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M3 11l9-8 9 8M5 10v10h14V10" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/></svg>; }
function OrdersIcon() { return <svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M3 7h18l-2 12H5L3 7zM8 7V5a4 4 0 018 0v2" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/></svg>; }
function BoxIcon() { return <svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M3 7l9-4 9 4-9 4-9-4zM3 7v10l9 4 9-4V7" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round"/></svg>; }
function GearIcon() { return <svg width="18" height="18" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="1.8"/><path d="M19 12a7 7 0 00-.1-1.3l2-1.5-2-3.4-2.3.9a7 7 0 00-2.3-1.3L13.7 3h-3.4l-.6 2.4a7 7 0 00-2.3 1.3l-2.3-.9-2 3.4 2 1.5A7 7 0 005 12c0 .4 0 .9.1 1.3l-2 1.5 2 3.4 2.3-.9a7 7 0 002.3 1.3L10.3 21h3.4l.6-2.4a7 7 0 002.3-1.3l2.3.9 2-3.4-2-1.5c.1-.4.1-.9.1-1.3z" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round"/></svg>; }
>>>>>>> origin/main
