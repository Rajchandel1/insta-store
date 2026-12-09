"use client";
<<<<<<< HEAD
import AsyncButton from "@/components/AsyncButton";
import {signOut} from "next-auth/react";
import {notify} from "@/lib/feedback";
=======
>>>>>>> origin/main
import { useEffect, useMemo, useRef, useState } from "react";
import { clearStore, loadStore, saveStore, type Store } from "@/lib/store";
import { fileToDataURL } from "@/lib/image";
import { requestNotify } from "@/lib/notify";
import { useRouter } from "next/navigation";
<<<<<<< HEAD
import MobileField from "@/components/MobileField";
import { existingMobile, validMobile, indianPhone } from "@/lib/phone";
import ShoppingDialog from "@/components/ShoppingDialog";
import PageLoading from "@/components/PageLoading";
=======
>>>>>>> origin/main
import HeroImageEditor from "@/components/HeroImageEditor";
import StoreTemplate from "@/components/StoreTemplate";
import ThemePicker from "@/components/ThemePicker";


const EMOJIS = ["✨","🕯️","🌷","🎁","🌸","💫","🪻","🍰","🌿","🧵","🌼","🪷"];

export default function SettingsPage() {
  const router = useRouter();
  const [store, setStore] = useState<Store | null>(null);
  const [original, setOriginal] = useState<Store | null>(null);
<<<<<<< HEAD
  const [resetOpen,setResetOpen]=useState(false);
  const [error,setError]=useState("");
  const [savedAt, setSavedAt] = useState<number | null>(null);
  const [uploadingLogo,setUploadingLogo]=useState(false);
=======
  const [savedAt, setSavedAt] = useState<number | null>(null);
>>>>>>> origin/main
  const [logoMode, setLogoMode] = useState<"emoji" | "image">("emoji");
  const logoFileRef = useRef<HTMLInputElement>(null);
  const [notifPerm, setNotifPerm] = useState<string>("default");

  useEffect(() => {
    const s = loadStore();
    if (!s) return;
<<<<<<< HEAD
    const editable={...s,phone:existingMobile(s.phone)};setStore(editable); setOriginal(editable);
=======
    setStore(s); setOriginal(s);
>>>>>>> origin/main
    setLogoMode(s.logoUrl ? "image" : "emoji");
    setNotifPerm(typeof Notification !== "undefined" ? Notification.permission : "unsupported");
  }, []);

  const isDirty = useMemo(() => {
    if (!store || !original) return false;
    return JSON.stringify(store) !== JSON.stringify(original);
  }, [store, original]);

<<<<<<< HEAD
  function set<K extends keyof Store>(k: K, v: Store[K]) { setError("");setStore(prev=>prev?{...prev,[k]:v}:prev); }
  useEffect(()=>{if(!savedAt)return;const timer=setTimeout(()=>setSavedAt(null),3500);return ()=>clearTimeout(timer)},[savedAt]);
  async function save() {
    if (!store) return;
    if(!validMobile(store.phone)){setError("Enter a valid 10-digit mobile number.");return;}
    if(store.name.trim().length<2 || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(store.slug) || ["dashboard","onboarding","signin","privacy","terms","s","api","admin","admin-ar","settings","store"].includes(store.slug)){setError("Enter a shop name and a valid, non-reserved store link.");return;}
    const latest=loadStore(); if(!latest){setError("Store no longer exists.");return;}
    const updated={...store,revision:latest.revision,products:latest.products,categories:latest.categories,orders:latest.orders};
    if (!await saveStore({...updated,phone:indianPhone(updated.phone)})) return; const saved=loadStore() ?? updated;const editable={...saved,phone:existingMobile(saved.phone)};setStore(editable);setOriginal(editable);
    setSavedAt(Date.now());
  }
  async function reset() {
    if (!await clearStore()) return;setResetOpen(false);router.push("/");
  }
  async function onLogoFile(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0]; if (!f || !store) return;
    if(uploadingLogo)return;
    setUploadingLogo(true);
    let url: string;
    try { url = await fileToDataURL(f, 256, 0.88); } catch (error) { notify(error instanceof Error?error.message:"Image upload failed.","error"); return; } finally { setUploadingLogo(false);e.target.value = ""; }
    setStore(current => current ? { ...current, logoUrl: url } : current); setLogoMode("image");
=======
  function set<K extends keyof Store>(k: K, v: Store[K]) { if (store) setStore({ ...store, [k]: v }); }
  function save() {
    if (!store) return;
    saveStore(store); setOriginal(store);
    setSavedAt(Date.now());
  }
  function reset() {
    if (confirm("Reset your entire store? This clears all data.")) {
      clearStore(); router.push("/");
    }
  }
  async function onLogoFile(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0]; if (!f || !store) return;
    const url = await fileToDataURL(f, 256, 0.88);
    setStore({ ...store, logoUrl: url }); setLogoMode("image");
>>>>>>> origin/main
  }
  function clearLogoImage() { if (!store) return; setStore({ ...store, logoUrl: undefined }); setLogoMode("emoji"); }

  async function enableNotify() {
    const r = await requestNotify();
    setNotifPerm(r);
  }

<<<<<<< HEAD
  if (!store) return <PageLoading/>;

  const recentlySaved = savedAt !== null;
=======
  if (!store) return null;

  const recentlySaved = savedAt && Date.now() - savedAt < 3000;
>>>>>>> origin/main

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <div className="text-sm text-ink/50">Customize</div>
        <h1 className="font-display text-3xl sm:text-4xl">Settings</h1>
      </div>

      <Card title="Brand">
        <Field label="Shop name"><input className="input" value={store.name} onChange={(e) => set("name", e.target.value)} /></Field>
        <Field label="Tagline"><input className="input" value={store.tagline} onChange={(e) => set("tagline", e.target.value)} /></Field>
        <Field label="About"><textarea className="input min-h-24" value={store.about || ""} onChange={(e) => set("about", e.target.value)} placeholder="Tell your story in a few lines…" /></Field>

        <Field label="Logo">
          <div className="flex w-fit gap-1 rounded-full bg-ink/5 p-1 text-xs">
<<<<<<< HEAD
            <AsyncButton type="button" onClick={() => setLogoMode("emoji")} className={`rounded-full px-3 py-1.5 transition ${logoMode === "emoji" ? "bg-white shadow" : "text-ink/60"}`}>Emoji</AsyncButton>
            <AsyncButton type="button" onClick={() => setLogoMode("image")} className={`rounded-full px-3 py-1.5 transition ${logoMode === "image" ? "bg-white shadow" : "text-ink/60"}`}>Upload image</AsyncButton>
=======
            <button type="button" onClick={() => setLogoMode("emoji")} className={`rounded-full px-3 py-1.5 transition ${logoMode === "emoji" ? "bg-white shadow" : "text-ink/60"}`}>Emoji</button>
            <button type="button" onClick={() => setLogoMode("image")} className={`rounded-full px-3 py-1.5 transition ${logoMode === "image" ? "bg-white shadow" : "text-ink/60"}`}>Upload image</button>
>>>>>>> origin/main
          </div>
          {logoMode === "emoji" ? (
            <div className="mt-3 flex flex-wrap gap-2">
              {EMOJIS.map((e) => (
<<<<<<< HEAD
                <AsyncButton key={e} onClick={() => { set("logo", e); set("logoUrl", undefined); }} className={`grid h-10 w-10 place-items-center rounded-xl text-lg transition ${store.logo === e && !store.logoUrl ? "bg-ink text-cream" : "bg-white border border-ink/10 hover:bg-cream"}`}>{e}</AsyncButton>
=======
                <button key={e} onClick={() => { set("logo", e); set("logoUrl", undefined); }} className={`grid h-10 w-10 place-items-center rounded-xl text-lg transition ${store.logo === e && !store.logoUrl ? "bg-ink text-cream" : "bg-white border border-ink/10 hover:bg-cream"}`}>{e}</button>
>>>>>>> origin/main
              ))}
            </div>
          ) : (
            <div className="mt-3 flex items-center gap-3">
              {store.logoUrl ? (
                <div className="relative">
                  <img src={store.logoUrl} alt="logo" className="h-16 w-16 rounded-2xl object-cover ring-2 ring-ink/10" />
<<<<<<< HEAD
                  <AsyncButton type="button" onClick={clearLogoImage} className="absolute -right-1.5 -top-1.5 grid h-5 w-5 place-items-center rounded-full bg-ink text-[10px] text-cream">×</AsyncButton>
=======
                  <button type="button" onClick={clearLogoImage} className="absolute -right-1.5 -top-1.5 grid h-5 w-5 place-items-center rounded-full bg-ink text-[10px] text-cream">×</button>
>>>>>>> origin/main
                </div>
              ) : (
                <div className="grid h-16 w-16 place-items-center rounded-2xl border-2 border-dashed border-ink/15 text-ink/40">+</div>
              )}
<<<<<<< HEAD
              <AsyncButton type="button" busy={uploadingLogo} onClick={() => logoFileRef.current?.click()} className="btn-outline px-4 py-2 text-sm">{store.logoUrl ? "Change" : "Upload"}</AsyncButton>
              <input ref={logoFileRef} type="file" accept="image/*" disabled={uploadingLogo} className="hidden" onChange={onLogoFile} />
=======
              <button type="button" onClick={() => logoFileRef.current?.click()} className="btn-outline px-4 py-2 text-sm">{store.logoUrl ? "Change" : "Upload"}</button>
              <input ref={logoFileRef} type="file" accept="image/*" className="hidden" onChange={onLogoFile} />
>>>>>>> origin/main
            </div>
          )}
        </Field>
      </Card>

      <Card title="Contact">
<<<<<<< HEAD
        <Field label="WhatsApp number"><MobileField value={store.phone} onChange={v=>set("phone",v)}/></Field>
        <Field label="Instagram link"><input type="url" placeholder="https://www.instagram.com/yourshop/" className="input" value={store.instagram || ""} onChange={(e) => set("instagram", e.target.value)} /></Field>
=======
        <Field label="WhatsApp number"><input className="input" value={store.phone} onChange={(e) => set("phone", e.target.value)} /></Field>
        <Field label="Instagram"><input className="input" value={store.instagram || ""} onChange={(e) => set("instagram", e.target.value)} /></Field>
>>>>>>> origin/main
      </Card>

      <Card title="Store template"><ThemePicker store={store} value={store.theme} onSelect={theme=>set("theme",theme)}/></Card>

      <Card title="Storefront cover"><HeroImageEditor value={store.banner} position={store.bannerPosition} onChange={banner=>set("banner",banner)} onPositionChange={position=>set("bannerPosition",position)}/></Card>
      <Card title="Live storefront preview"><div className="max-h-[600px] overflow-y-auto rounded-2xl"><StoreTemplate key={store.theme} store={store} preview/></div></Card>

      <Card title="Your link">
        <Field label="Store slug">
          <div className="flex items-center gap-2">
<<<<<<< HEAD
            <span className="text-sm text-ink/50">/</span>
            <input className="input min-w-0 flex-1" value={store.slug} onChange={(e) => set("slug", e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ""))} />
=======
            <span className="text-sm text-ink/50">lumé.shop/</span>
            <input className="input flex-1" value={store.slug} onChange={(e) => set("slug", e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ""))} />
>>>>>>> origin/main
          </div>
        </Field>
      </Card>

      <Card title="Notifications">
        <div className="flex flex-wrap items-center gap-3 rounded-2xl bg-cream/60 p-4">
          <span className="text-2xl">🔔</span>
<<<<<<< HEAD
          <div className="flex-1 min-w-0">
            <div className="font-semibold">Browser notifications</div>
            <div className="text-xs text-ink/60">
              {notifPerm === "granted" && "Enabled while your dashboard is open."}
              {notifPerm === "denied" && "Blocked. Allow notifications in your browser settings."}
              {notifPerm === "default" && "Off. Enable local order alerts."}
=======
          <div className="flex-1 min-w-[200px]">
            <div className="font-semibold">Browser notifications</div>
            <div className="text-xs text-ink/60">
              {notifPerm === "granted" && "Enabled — you'll be pinged for new orders."}
              {notifPerm === "denied" && "Blocked. Allow notifications in your browser settings."}
              {notifPerm === "default" && "Off. Enable to get instant order pings."}
>>>>>>> origin/main
              {notifPerm === "unsupported" && "Not supported in this browser."}
            </div>
          </div>
          {notifPerm !== "granted" && notifPerm !== "unsupported" && (
<<<<<<< HEAD
            <AsyncButton onClick={enableNotify} className="btn-outline px-4 py-2 text-sm">Enable</AsyncButton>
          )}
          {notifPerm === "granted" && (
            <AsyncButton onClick={() => { try { new Notification("Lumé test ping ✨", { body: "Notifications are working perfectly." }); } catch {} }} className="btn-outline px-4 py-2 text-sm">Test</AsyncButton>
=======
            <button onClick={enableNotify} className="btn-outline px-4 py-2 text-sm">Enable</button>
          )}
          {notifPerm === "granted" && (
            <button onClick={() => { try { new Notification("Lumé test ping ✨", { body: "Notifications are working perfectly." }); } catch {} }} className="btn-outline px-4 py-2 text-sm">Test</button>
>>>>>>> origin/main
          )}
        </div>
      </Card>

<<<<<<< HEAD
      {error&&<p role="alert" className="rounded-xl bg-rose-50 p-3 text-sm text-rose-800">{error}</p>}
      {recentlySaved&&<div role="status" className="lume-saved-toast fixed bottom-24 left-3 right-3 z-50 rounded-2xl bg-emerald-700 p-4 text-white shadow-glow sm:left-auto sm:right-6 sm:w-80 lg:bottom-6"><strong>Changes saved</strong><p className="text-sm text-white/80">Your storefront settings are up to date.</p></div>}
      {isDirty && (
        <div className="v3-unsaved sticky bottom-24 z-20 rounded-3xl bg-ink p-4 text-cream shadow-glow lg:bottom-4"><div><strong>Unsaved changes</strong><p className="text-xs text-cream/70">Save to update your storefront.</p></div><div className="v3-unsaved-actions"><AsyncButton onClick={()=>{setStore(original);setError("");setLogoMode(original?.logoUrl?"image":"emoji")}} className="rounded-full bg-cream/10 px-4 py-3 text-sm">Discard</AsyncButton><AsyncButton disabled={uploadingLogo} onClick={save} className="rounded-full bg-cream px-5 py-3 text-sm font-medium text-ink">Save changes</AsyncButton></div></div>
=======
      {(isDirty || recentlySaved) && (
        <div className={`sticky bottom-20 z-20 flex items-center gap-3 rounded-3xl p-4 shadow-glow lg:bottom-4 ${isDirty ? "bg-ink text-cream" : "bg-emerald-600 text-white"}`}>
          <span className="text-sm">{isDirty ? "Unsaved changes" : "Saved ✨"}</span>
          {isDirty && (
            <>
              <button onClick={() => { setStore(original); }} className="ml-auto rounded-full bg-cream/10 px-4 py-2 text-sm hover:bg-cream/20">Discard</button>
              <button onClick={save} className="rounded-full bg-cream px-5 py-2 text-sm font-medium text-ink hover:bg-white">Save changes</button>
            </>
          )}
        </div>
>>>>>>> origin/main
      )}

      <div className="rounded-3xl border border-rose-200 bg-rose-50/50 p-5">
        <div className="font-display text-lg text-rose-900">Danger zone</div>
        <p className="text-sm text-rose-900/70">Reset your store and start over.</p>
<<<<<<< HEAD
        <AsyncButton onClick={()=>setResetOpen(true)} className="mt-3 rounded-full bg-rose-600 px-4 py-2 text-sm text-white hover:bg-rose-700">Unpublish store</AsyncButton>
      </div>
      <AsyncButton className="btn-outline px-5 py-3" onClick={()=>signOut({redirectTo:"/signin"})}>Sign out</AsyncButton>
      {resetOpen&&<ShoppingDialog label="Confirm store reset" onClose={()=>setResetOpen(false)}><div className="w-full max-w-md rounded-3xl bg-white p-6"><h2 className="font-display text-2xl">Unpublish your store?</h2><p className="mt-3 text-sm text-ink/70">This hides your storefront from customers. Your products and order history are preserved.</p><div className="mt-6 flex flex-wrap gap-3"><AsyncButton className="btn-outline flex-1 py-3" onClick={()=>setResetOpen(false)}>Cancel</AsyncButton><AsyncButton className="flex-1 rounded-full bg-rose-700 px-4 py-3 text-white" onClick={reset}>Yes, unpublish</AsyncButton></div></div></ShoppingDialog>}
=======
        <button onClick={reset} className="mt-3 rounded-full bg-rose-600 px-4 py-2 text-sm text-white hover:bg-rose-700">Reset store</button>
      </div>
>>>>>>> origin/main
    </div>
  );
}

function Card({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-3xl bg-white p-6 shadow-card sm:p-7">
      <div className="font-display text-xl">{title}</div>
      <div className="mt-5 space-y-5">{children}</div>
    </section>
  );
}
function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (<div><div className="label mb-2">{label}</div>{children}</div>);
}
