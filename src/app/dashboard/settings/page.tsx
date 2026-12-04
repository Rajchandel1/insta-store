"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { clearStore, loadStore, saveStore, type Store } from "@/lib/store";
import { fileToDataURL } from "@/lib/image";
import { requestNotify } from "@/lib/notify";
import { useRouter } from "next/navigation";
import HeroImageEditor from "@/components/HeroImageEditor";
import StoreTemplate from "@/components/StoreTemplate";
import ThemePicker from "@/components/ThemePicker";


const EMOJIS = ["✨","🕯️","🌷","🎁","🌸","💫","🪻","🍰","🌿","🧵","🌼","🪷"];

export default function SettingsPage() {
  const router = useRouter();
  const [store, setStore] = useState<Store | null>(null);
  const [original, setOriginal] = useState<Store | null>(null);
  const [savedAt, setSavedAt] = useState<number | null>(null);
  const [logoMode, setLogoMode] = useState<"emoji" | "image">("emoji");
  const logoFileRef = useRef<HTMLInputElement>(null);
  const [notifPerm, setNotifPerm] = useState<string>("default");

  useEffect(() => {
    const s = loadStore();
    if (!s) return;
    setStore(s); setOriginal(s);
    setLogoMode(s.logoUrl ? "image" : "emoji");
    setNotifPerm(typeof Notification !== "undefined" ? Notification.permission : "unsupported");
  }, []);

  const isDirty = useMemo(() => {
    if (!store || !original) return false;
    return JSON.stringify(store) !== JSON.stringify(original);
  }, [store, original]);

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
  }
  function clearLogoImage() { if (!store) return; setStore({ ...store, logoUrl: undefined }); setLogoMode("emoji"); }

  async function enableNotify() {
    const r = await requestNotify();
    setNotifPerm(r);
  }

  if (!store) return null;

  const recentlySaved = savedAt && Date.now() - savedAt < 3000;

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
            <button type="button" onClick={() => setLogoMode("emoji")} className={`rounded-full px-3 py-1.5 transition ${logoMode === "emoji" ? "bg-white shadow" : "text-ink/60"}`}>Emoji</button>
            <button type="button" onClick={() => setLogoMode("image")} className={`rounded-full px-3 py-1.5 transition ${logoMode === "image" ? "bg-white shadow" : "text-ink/60"}`}>Upload image</button>
          </div>
          {logoMode === "emoji" ? (
            <div className="mt-3 flex flex-wrap gap-2">
              {EMOJIS.map((e) => (
                <button key={e} onClick={() => { set("logo", e); set("logoUrl", undefined); }} className={`grid h-10 w-10 place-items-center rounded-xl text-lg transition ${store.logo === e && !store.logoUrl ? "bg-ink text-cream" : "bg-white border border-ink/10 hover:bg-cream"}`}>{e}</button>
              ))}
            </div>
          ) : (
            <div className="mt-3 flex items-center gap-3">
              {store.logoUrl ? (
                <div className="relative">
                  <img src={store.logoUrl} alt="logo" className="h-16 w-16 rounded-2xl object-cover ring-2 ring-ink/10" />
                  <button type="button" onClick={clearLogoImage} className="absolute -right-1.5 -top-1.5 grid h-5 w-5 place-items-center rounded-full bg-ink text-[10px] text-cream">×</button>
                </div>
              ) : (
                <div className="grid h-16 w-16 place-items-center rounded-2xl border-2 border-dashed border-ink/15 text-ink/40">+</div>
              )}
              <button type="button" onClick={() => logoFileRef.current?.click()} className="btn-outline px-4 py-2 text-sm">{store.logoUrl ? "Change" : "Upload"}</button>
              <input ref={logoFileRef} type="file" accept="image/*" className="hidden" onChange={onLogoFile} />
            </div>
          )}
        </Field>
      </Card>

      <Card title="Contact">
        <Field label="WhatsApp number"><input className="input" value={store.phone} onChange={(e) => set("phone", e.target.value)} /></Field>
        <Field label="Instagram"><input className="input" value={store.instagram || ""} onChange={(e) => set("instagram", e.target.value)} /></Field>
      </Card>

      <Card title="Store template"><ThemePicker store={store} value={store.theme} onSelect={theme=>set("theme",theme)}/></Card>

      <Card title="Storefront cover"><HeroImageEditor value={store.banner} position={store.bannerPosition} onChange={banner=>set("banner",banner)} onPositionChange={position=>set("bannerPosition",position)}/></Card>
      <Card title="Live storefront preview"><div className="max-h-[600px] overflow-y-auto rounded-2xl"><StoreTemplate key={store.theme} store={store} preview/></div></Card>

      <Card title="Your link">
        <Field label="Store slug">
          <div className="flex items-center gap-2">
            <span className="text-sm text-ink/50">lumé.shop/</span>
            <input className="input flex-1" value={store.slug} onChange={(e) => set("slug", e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ""))} />
          </div>
        </Field>
      </Card>

      <Card title="Notifications">
        <div className="flex flex-wrap items-center gap-3 rounded-2xl bg-cream/60 p-4">
          <span className="text-2xl">🔔</span>
          <div className="flex-1 min-w-[200px]">
            <div className="font-semibold">Browser notifications</div>
            <div className="text-xs text-ink/60">
              {notifPerm === "granted" && "Enabled — you'll be pinged for new orders."}
              {notifPerm === "denied" && "Blocked. Allow notifications in your browser settings."}
              {notifPerm === "default" && "Off. Enable to get instant order pings."}
              {notifPerm === "unsupported" && "Not supported in this browser."}
            </div>
          </div>
          {notifPerm !== "granted" && notifPerm !== "unsupported" && (
            <button onClick={enableNotify} className="btn-outline px-4 py-2 text-sm">Enable</button>
          )}
          {notifPerm === "granted" && (
            <button onClick={() => { try { new Notification("Lumé test ping ✨", { body: "Notifications are working perfectly." }); } catch {} }} className="btn-outline px-4 py-2 text-sm">Test</button>
          )}
        </div>
      </Card>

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
      )}

      <div className="rounded-3xl border border-rose-200 bg-rose-50/50 p-5">
        <div className="font-display text-lg text-rose-900">Danger zone</div>
        <p className="text-sm text-rose-900/70">Reset your store and start over.</p>
        <button onClick={reset} className="mt-3 rounded-full bg-rose-600 px-4 py-2 text-sm text-white hover:bg-rose-700">Reset store</button>
      </div>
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
