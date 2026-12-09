"use client";
<<<<<<< HEAD
import AsyncButton from "@/components/AsyncButton";
import {notify} from "@/lib/feedback";
import StoreTemplate from "@/components/StoreTemplate";
import RouteLink from "@/components/RouteLink";
import PageLoading from "@/components/PageLoading";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useEffect, useState } from "react";
import { loadStore, type Store } from "@/lib/store";
=======
import Link from "next/link";
import { useEffect, useState } from "react";
import { loadStore, saveStore, seedDemoOrders, type Store } from "@/lib/store";
>>>>>>> origin/main
import { getNotifyPref, notifyPermission, requestNotify, setNotifyPref } from "@/lib/notify";
import Confetti from "@/components/Confetti";

export default function LivePage() {
<<<<<<< HEAD
  const router=useRouter();
=======
>>>>>>> origin/main
  const [store, setStore] = useState<Store | null>(null);
  const [copied, setCopied] = useState(false);
  const [askNotify, setAskNotify] = useState(false);

  useEffect(() => {
    const s = loadStore();
<<<<<<< HEAD
    if (!s) {router.replace("/onboarding/shop");return;}
    setStore(s);
    window.scrollTo(0,0);
    const frame=requestAnimationFrame(()=>window.scrollTo(0,0));
=======
    if (!s) return;
    if (s.orders.length === 0 && s.products.length > 0) {
      const withOrders = { ...s, orders: seedDemoOrders(s) };
      saveStore(withOrders);
      setStore(withOrders);
    } else setStore(s);
>>>>>>> origin/main

    // Ask for notifications if not asked yet
    const perm = notifyPermission();
    const pref = getNotifyPref();
    if (perm === "default" && !pref) setAskNotify(true);
<<<<<<< HEAD
    return ()=>cancelAnimationFrame(frame);
  }, [router]);

  useEffect(()=>{if(!store)return;const id=requestAnimationFrame(()=>window.scrollTo({top:0,left:0,behavior:"auto"}));return()=>cancelAnimationFrame(id)},[store]);
  if (!store) return <PageLoading/>;
  const url = `${window.location.host}/${store.slug}`;
  const fullUrl = typeof window !== "undefined" ? `${window.location.origin}/${store.slug}` : `/${store.slug}`;

  async function copy() {
    try { await navigator.clipboard.writeText(fullUrl); setCopied(true); setTimeout(() => setCopied(false), 1800); }
    catch { notify("Copy the link manually from the store URL above.","info"); }
  }
  async function shareInsta() {
    if (navigator.share) { try { await navigator.share({ title: "My Lumé store", url: fullUrl }); return; } catch (error) { if (error instanceof DOMException && error.name === "AbortError") return; } }
    await copy();
  }
=======
  }, []);

  if (!store) return null;
  const url = `lumé.shop/${store.slug}`;
  const fullUrl = typeof window !== "undefined" ? `${window.location.origin}/${store.slug}` : `/${store.slug}`;

  function copy() {
    navigator.clipboard.writeText(fullUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  }
  function shareInsta() { window.open(`https://instagram.com`, "_blank"); }
>>>>>>> origin/main

  async function enableNotify() {
    const r = await requestNotify();
    setAskNotify(false);
    if (r === "granted") {
<<<<<<< HEAD
      try { new Notification("Lumé is ready!", { body: "Local order alerts are enabled." }); } catch {}
=======
      try { new Notification("Lumé is ready ✨", { body: "We'll ping you the moment an order comes in." }); } catch {}
>>>>>>> origin/main
    }
  }

  function dismissNotify() {
    setNotifyPref("denied");
    setAskNotify(false);
  }

  return (
    <main className="relative min-h-screen overflow-hidden bg-cream">
      <div className="orbs" aria-hidden><span /></div>
      <Confetti count={90} duration={5000} />

<<<<<<< HEAD
      <div className="relative z-10 mx-auto max-w-6xl space-y-10 py-6 sm:py-10">
        <div className="animate-fade-up">
          <h1 className="font-display text-[clamp(1.8rem,6.5vw,3.75rem)] leading-tight break-words">
            Congratulations, <span className="italic text-gradient">{store.name}</span> is ready!
          </h1>
          <p className="mt-4 text-lg text-ink/70">Your store is published. Share your link with customers.</p>
=======
      <div className="relative z-10 mx-auto grid max-w-5xl gap-10 px-5 py-12 sm:px-8 lg:grid-cols-[1.1fr_1fr] lg:items-center">
        <div className="animate-fade-up">
          <span className="chip mb-4"><span className="h-1.5 w-1.5 rounded-full bg-green-500" /> Your store is live</span>
          <h1 className="font-display text-5xl leading-[1.05] sm:text-6xl">
            Congratulations, <span className="italic text-gradient">{store.name}</span> is live ✨
          </h1>
          <p className="mt-4 text-lg text-ink/70">Share your link in your Instagram bio and start glowing.</p>
>>>>>>> origin/main

          <div className="mt-8 rounded-2xl bg-white/80 p-4 shadow-card backdrop-blur">
            <div className="text-xs uppercase tracking-wider text-ink/50">Your store URL</div>
            <div className="mt-1 flex items-center gap-2">
<<<<<<< HEAD
              <span className="min-w-0 break-all font-display text-lg text-ink">{url}</span>
              <AsyncButton onClick={copy} className="btn-outline ml-auto px-3 py-1.5 text-xs">
                {copied ? "Copied ✓" : "Copy"}
              </AsyncButton>
=======
              <span className="truncate font-display text-xl text-ink">{url}</span>
              <button onClick={copy} className="btn-outline ml-auto px-3 py-1.5 text-xs">
                {copied ? "Copied ✓" : "Copy"}
              </button>
>>>>>>> origin/main
            </div>
          </div>

          {askNotify && (
<<<<<<< HEAD
            <div className="mt-4 flex flex-wrap items-center gap-3 rounded-2xl border border-royal-200 bg-white p-4 text-sm text-royal-900 shadow-card">
              <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-royal-100"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4"/></svg></span>
              <div className="flex-1 min-w-0">
                <div className="font-semibold">Get notified for new orders</div>
                <div className="text-xs text-royal-900/70">Get alerts for new orders while the dashboard is open.</div>
              </div>
              <AsyncButton onClick={enableNotify} className="rounded-full bg-royal-700 px-4 py-3 text-sm text-white">Enable</AsyncButton>
              <AsyncButton onClick={dismissNotify} className="px-3 py-3 text-sm text-royal-900/70">Not now</AsyncButton>
            </div>
          )}

          <div className="mt-5 grid gap-3 sm:flex sm:flex-wrap">
            <AsyncButton onClick={shareInsta} className="btn-primary px-5 py-3">
              <InstaIcon /> Share store link
            </AsyncButton>
            <Link href={`/${store.slug}`} target="_blank" rel="noopener noreferrer" className="btn-outline px-5 py-3">View my store ↗</Link>
            <RouteLink href="/dashboard" className="btn-primary px-6 py-3 shadow-card">Go to dashboard →</RouteLink>
          </div>
        </div>

        <section className="min-w-0"><h2 className="mb-4 font-display text-2xl">Your selected storefront</h2><StoreTemplate key={store.theme} store={store} preview/></section>
=======
            <div className="mt-4 flex flex-wrap items-center gap-3 rounded-2xl border border-royal-200 bg-royal-50 p-4 text-sm text-royal-900">
              <span className="text-lg">🔔</span>
              <div className="flex-1 min-w-[180px]">
                <div className="font-semibold">Get notified for new orders</div>
                <div className="text-xs text-royal-900/70">Browser pings you instantly when a buyer orders.</div>
              </div>
              <button onClick={enableNotify} className="rounded-full bg-royal-700 px-3 py-1.5 text-xs text-white">Enable</button>
              <button onClick={dismissNotify} className="text-xs text-royal-900/60">Not now</button>
            </div>
          )}

          <div className="mt-5 flex flex-wrap gap-3">
            <button onClick={shareInsta} className="btn-primary px-5 py-3">
              <InstaIcon /> Share on Instagram
            </button>
            <Link href={`/${store.slug}`} className="btn-outline px-5 py-3">View my store</Link>
            <Link href="/dashboard" className="btn-ghost px-5 py-3">Go to dashboard →</Link>
          </div>
        </div>

        <div className="animate-fade-up [animation-delay:160ms]">
          <div className="relative mx-auto w-full max-w-sm rotate-[-1.5deg] overflow-hidden rounded-[28px] bg-white p-3 shadow-glow">
            <div className="overflow-hidden rounded-3xl">
              <div className="relative h-44 bg-gradient-to-br from-royal-300 via-royal-500 to-royal-800 p-5 text-cream">
                <div className="font-display text-3xl">{store.name}</div>
                <div className="text-sm opacity-80">{store.tagline || "Beautifully made."}</div>
                <div className="absolute right-4 top-4 grid h-12 w-12 place-items-center overflow-hidden rounded-2xl bg-white/20 text-xl backdrop-blur">
                  {store.logoUrl ? <img src={store.logoUrl} className="h-full w-full object-cover" alt="" /> : store.logo}
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3 bg-cream p-4">
                {store.products.slice(0, 4).map((p) => (
                  <div key={p.id} className="overflow-hidden rounded-2xl bg-white shadow-soft">
                    <div className="aspect-square overflow-hidden">
                      <img src={p.image} alt={p.name} className="h-full w-full object-cover" />
                    </div>
                    <div className="p-2">
                      <div className="truncate text-xs font-semibold">{p.name}</div>
                      <div className="text-[11px] text-ink/60">₹{p.price}</div>
                    </div>
                  </div>
                ))}
              </div>
              <div className="bg-cream px-4 pb-4">
                <div className="rounded-2xl bg-ink px-4 py-3 text-center text-sm text-cream">lumé.shop/{store.slug}</div>
              </div>
            </div>
          </div>
        </div>
>>>>>>> origin/main
      </div>
    </main>
  );
}

function InstaIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
      <rect x="3" y="3" width="18" height="18" rx="5" stroke="currentColor" strokeWidth="1.8"/>
      <circle cx="12" cy="12" r="4" stroke="currentColor" strokeWidth="1.8"/>
      <circle cx="17.5" cy="6.5" r="1.2" fill="currentColor"/>
    </svg>
  );
}
