"use client";
import AsyncButton from "@/components/AsyncButton";
import {notify} from "@/lib/feedback";
import StoreTemplate from "@/components/StoreTemplate";
import RouteLink from "@/components/RouteLink";
import PageLoading from "@/components/PageLoading";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useEffect, useState } from "react";
import { loadStore, type Store } from "@/lib/store";
import { getNotifyPref, notifyPermission, requestNotify, setNotifyPref } from "@/lib/notify";
import Confetti from "@/components/Confetti";

export default function LivePage() {
  const router=useRouter();
  const [store, setStore] = useState<Store | null>(null);
  const [copied, setCopied] = useState(false);
  const [askNotify, setAskNotify] = useState(false);

  useEffect(() => {
    const s = loadStore();
    if (!s) {router.replace("/onboarding/shop");return;}
    setStore(s);
    window.scrollTo(0,0);
    const frame=requestAnimationFrame(()=>window.scrollTo(0,0));

    // Ask for notifications if not asked yet
    const perm = notifyPermission();
    const pref = getNotifyPref();
    if (perm === "default" && !pref) setAskNotify(true);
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
    if (navigator.share) { try { await navigator.share({ title: "My Arrlo store", url: fullUrl }); return; } catch (error) { if (error instanceof DOMException && error.name === "AbortError") return; } }
    await copy();
  }

  async function enableNotify() {
    const r = await requestNotify();
    setAskNotify(false);
    if (r === "granted") {
      try { new Notification("Arrlo is ready!", { body: "Local order alerts are enabled." }); } catch {}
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

      <div className="relative z-10 mx-auto max-w-6xl space-y-10 py-6 sm:py-10">
        <div className="animate-fade-up">
          <h1 className="font-display text-[clamp(1.8rem,6.5vw,3.75rem)] leading-tight break-words">
            Congratulations, <span className="italic text-gradient">{store.name}</span> is ready!
          </h1>
          <p className="mt-4 text-lg text-ink/70">Your store is published. Share your link with customers.</p>

          <div className="mt-8 rounded-2xl bg-white/80 p-4 shadow-card backdrop-blur">
            <div className="text-xs uppercase tracking-wider text-ink/50">Your store URL</div>
            <div className="mt-1 flex items-center gap-2">
              <span className="min-w-0 break-all font-display text-lg text-ink">{url}</span>
              <AsyncButton onClick={copy} className="btn-outline ml-auto px-3 py-1.5 text-xs">
                {copied ? "Copied ✓" : "Copy"}
              </AsyncButton>
            </div>
          </div>

          {askNotify && (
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
