"use client";
<<<<<<< HEAD
import AsyncButton from "@/components/AsyncButton";
import {notify} from "@/lib/feedback";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";
import { emptyStore, loadStore, saveStore, slugify, type Store } from "@/lib/store";
import MobileField from "@/components/MobileField";
import { existingMobile, validMobile, indianPhone } from "@/lib/phone";
=======
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { emptyStore, loadStore, saveStore, slugify, type Store } from "@/lib/store";
>>>>>>> origin/main
import { fileToDataURL } from "@/lib/image";

const CATEGORIES = ["Candles", "Flowers", "Gifts", "Crafts", "Skincare", "Jewellery", "Bakery", "Other"];
const EMOJIS = ["✨", "🕯️", "🌷", "🎁", "🌸", "💫", "🪻", "🍰", "🌿", "🧵"];

<<<<<<< HEAD
const RESERVED = ["dashboard", "onboarding", "signin", "s", "api", "admin", "admin-ar", "settings", "store", "privacy", "terms"];
=======
const RESERVED = ["dashboard", "onboarding", "signin", "s", "api", "admin", "settings", "store"];
>>>>>>> origin/main

export default function ShopStep() {
  const router = useRouter();
  const [s, setS] = useState<Store>(() => emptyStore());
  const fileRef = useRef<HTMLInputElement>(null);
<<<<<<< HEAD
  const [pending,startTransition] = useTransition();
  const [uploadingLogo,setUploadingLogo]=useState(false);
=======
>>>>>>> origin/main
  const [logoMode, setLogoMode] = useState<"emoji" | "image">("emoji");

  useEffect(() => {
    const existing = loadStore();
    if (existing) {
<<<<<<< HEAD
      setS({...existing,phone:existingMobile(existing.phone)});
=======
      setS(existing);
>>>>>>> origin/main
      if (existing.logoUrl) setLogoMode("image");
    }
  }, []);

  function update<K extends keyof Store>(k: K, v: Store[K]) {
    setS((prev) => ({ ...prev, [k]: v }));
  }

  async function onLogoFile(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    if (!f) return;
<<<<<<< HEAD
    if(uploadingLogo)return;
    setUploadingLogo(true);
    let url: string;
    try { url = await fileToDataURL(f, 256, 0.88); } catch (error) { notify(error instanceof Error?error.message:"Image upload failed.","error"); return; } finally { setUploadingLogo(false);e.target.value = ""; }
=======
    const url = await fileToDataURL(f, 256, 0.88);
>>>>>>> origin/main
    update("logoUrl", url);
    setLogoMode("image");
  }

  function clearLogoImage() {
    update("logoUrl", undefined);
    setLogoMode("emoji");
  }

<<<<<<< HEAD
  async function next() {
    if (!canContinue || pending) return;
    let slug = s.slug || slugify(s.name) || "my-store";
    if (RESERVED.includes(slug)) slug = `${slug}-shop`;
    const final = { ...s, slug, phone:indianPhone(s.phone) };
    if (!await saveStore(final)) return;
    startTransition(()=>router.push("/onboarding/theme"));
  }

  const canContinue = s.name.trim().length >= 2 && validMobile(s.phone);
=======
  function next() {
    let slug = s.slug || slugify(s.name || "my-store");
    if (RESERVED.includes(slug)) slug = `${slug}-shop`;
    const final = { ...s, slug };
    saveStore(final);
    router.push("/onboarding/products");
  }

  const canContinue = s.name.trim().length >= 2 && s.phone.trim().length >= 4;
>>>>>>> origin/main

  return (
    <div className="grid gap-10 lg:grid-cols-[1.1fr_1fr] lg:items-start">
      <div className="animate-fade-up">
        <span className="chip mb-4"><span className="h-1.5 w-1.5 rounded-full bg-royal-500" /> Tell us about your shop</span>
        <h1 className="font-display text-4xl leading-tight sm:text-5xl">
          What&apos;s the <span className="italic text-gradient">name</span> of your beautiful little shop?
        </h1>
        <p className="mt-3 max-w-lg text-ink/70">Don&apos;t worry — you can change anything later in your dashboard.</p>

        <div className="mt-8 space-y-5 rounded-3xl bg-white/70 p-6 shadow-card backdrop-blur sm:p-8">
          <div>
            <label className="label">Shop name</label>
            <input
              className="input mt-2"
              placeholder="Maison Lila"
              value={s.name}
              onChange={(e) => { update("name", e.target.value); update("slug", slugify(e.target.value)); }}
            />
            {s.name && (
              <div className="mt-2 text-xs text-ink/60">
<<<<<<< HEAD
                Your link: <span className="font-medium text-royal-700">/{s.slug || slugify(s.name)}</span>
=======
                Your link: <span className="font-medium text-royal-700">lumé.shop/{s.slug || slugify(s.name)}</span>
>>>>>>> origin/main
              </div>
            )}
          </div>

          <div>
            <label className="label">A short tagline (optional)</label>
            <input className="input mt-2" placeholder="Burn slow, shine soft." value={s.tagline} onChange={(e) => update("tagline", e.target.value)} />
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label className="label">What do you sell?</label>
              <div className="mt-2 flex flex-wrap gap-2">
                {CATEGORIES.map((c) => (
<<<<<<< HEAD
                  <AsyncButton
=======
                  <button
>>>>>>> origin/main
                    key={c}
                    type="button"
                    onClick={() => update("category", c)}
                    className={`rounded-full px-3 py-1.5 text-sm transition ${s.category === c ? "bg-ink text-cream" : "bg-white/70 border border-ink/10 text-ink/70 hover:bg-white"}`}
                  >
                    {c}
<<<<<<< HEAD
                  </AsyncButton>
=======
                  </button>
>>>>>>> origin/main
                ))}
              </div>
            </div>
            <div>
              <label className="label">Your logo</label>
              <div className="mt-2 flex gap-1 rounded-full bg-ink/5 p-1 text-xs">
<<<<<<< HEAD
                <AsyncButton type="button" onClick={() => setLogoMode("emoji")} className={`flex-1 rounded-full px-3 py-1.5 transition ${logoMode === "emoji" ? "bg-white shadow" : "text-ink/60"}`}>Emoji</AsyncButton>
                <AsyncButton type="button" onClick={() => setLogoMode("image")} className={`flex-1 rounded-full px-3 py-1.5 transition ${logoMode === "image" ? "bg-white shadow" : "text-ink/60"}`}>Upload image</AsyncButton>
=======
                <button type="button" onClick={() => setLogoMode("emoji")} className={`flex-1 rounded-full px-3 py-1.5 transition ${logoMode === "emoji" ? "bg-white shadow" : "text-ink/60"}`}>Emoji</button>
                <button type="button" onClick={() => setLogoMode("image")} className={`flex-1 rounded-full px-3 py-1.5 transition ${logoMode === "image" ? "bg-white shadow" : "text-ink/60"}`}>Upload image</button>
>>>>>>> origin/main
              </div>

              {logoMode === "emoji" ? (
                <div className="mt-3 flex flex-wrap gap-2">
                  {EMOJIS.map((e) => (
<<<<<<< HEAD
                    <AsyncButton
=======
                    <button
>>>>>>> origin/main
                      key={e}
                      type="button"
                      onClick={() => update("logo", e)}
                      className={`grid h-10 w-10 place-items-center rounded-xl text-lg transition ${s.logo === e && !s.logoUrl ? "bg-ink text-cream" : "bg-white/70 border border-ink/10 hover:bg-white"}`}
                    >
                      {e}
<<<<<<< HEAD
                    </AsyncButton>
=======
                    </button>
>>>>>>> origin/main
                  ))}
                </div>
              ) : (
                <div className="mt-3 flex items-center gap-3">
                  {s.logoUrl ? (
                    <div className="relative">
                      <img src={s.logoUrl} alt="logo" className="h-16 w-16 rounded-2xl object-cover ring-2 ring-ink/10" />
<<<<<<< HEAD
                      <AsyncButton type="button" onClick={clearLogoImage} className="absolute -right-1.5 -top-1.5 grid h-5 w-5 place-items-center rounded-full bg-ink text-[10px] text-cream">×</AsyncButton>
=======
                      <button type="button" onClick={clearLogoImage} className="absolute -right-1.5 -top-1.5 grid h-5 w-5 place-items-center rounded-full bg-ink text-[10px] text-cream">×</button>
>>>>>>> origin/main
                    </div>
                  ) : (
                    <div className="grid h-16 w-16 place-items-center rounded-2xl border-2 border-dashed border-ink/15 text-ink/40">+</div>
                  )}
                  <div className="flex-1">
<<<<<<< HEAD
                    <AsyncButton type="button" busy={uploadingLogo} onClick={() => fileRef.current?.click()} className="btn-outline px-4 py-2 text-sm">
                      {s.logoUrl ? "Change image" : "Upload image"}
                    </AsyncButton>
                    <div className="mt-1 text-xs text-ink/50">PNG or JPG, square works best</div>
                    <input ref={fileRef} type="file" accept="image/*" disabled={uploadingLogo} className="hidden" onChange={onLogoFile} />
=======
                    <button type="button" onClick={() => fileRef.current?.click()} className="btn-outline px-4 py-2 text-sm">
                      {s.logoUrl ? "Change image" : "Upload image"}
                    </button>
                    <div className="mt-1 text-xs text-ink/50">PNG or JPG, square works best</div>
                    <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={onLogoFile} />
>>>>>>> origin/main
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label className="label">WhatsApp number</label>
<<<<<<< HEAD
              <MobileField value={s.phone} onChange={v=>update("phone",v)}/>
              <div className="mt-1 text-xs text-ink/50">Customers can use this number to contact you.</div>
            </div>
            <div>
              <label className="label">Instagram link (optional)</label>
              <input className="input mt-2" type="url" placeholder="https://www.instagram.com/yourshop/" value={s.instagram} onChange={(e) => update("instagram", e.target.value)} />
=======
              <input className="input mt-2" placeholder="+91 98xxx xxxxx" value={s.phone} onChange={(e) => update("phone", e.target.value)} />
              <div className="mt-1 text-xs text-ink/50">Orders land here instantly.</div>
            </div>
            <div>
              <label className="label">Instagram handle (optional)</label>
              <input className="input mt-2" placeholder="@maisonlila" value={s.instagram} onChange={(e) => update("instagram", e.target.value)} />
>>>>>>> origin/main
            </div>
          </div>
        </div>

        <div className="mt-6 flex items-center justify-between">
<<<<<<< HEAD
          <span className="text-xs text-ink/50">Saved when you continue</span>
          <AsyncButton onClick={next} disabled={!canContinue || pending || uploadingLogo} className="btn-primary px-6 py-3">
            {pending ? <><span className="lume-spinner"/> Loading…</> : "Continue"}
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="M5 12h14M13 6l6 6-6 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
          </AsyncButton>
=======
          <span className="text-xs text-ink/50">Auto-saved as you type</span>
          <button onClick={next} disabled={!canContinue} className="btn-primary px-6 py-3">
            Continue
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="M5 12h14M13 6l6 6-6 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
          </button>
>>>>>>> origin/main
        </div>
      </div>

      <LivePreviewCard s={s} />
    </div>
  );
}

function LivePreviewCard({ s }: { s: Store }) {
  return (
    <div className="sticky top-8 animate-fade-up [animation-delay:120ms]">
      <div className="rounded-3xl bg-white/60 p-3 shadow-glow backdrop-blur">
        <div className="overflow-hidden rounded-2xl bg-cream">
<<<<<<< HEAD
          <div className="relative min-h-40 bg-gradient-to-br from-royal-300 via-royal-500 to-royal-700 p-5 text-cream">
            <div className="break-words pr-14 font-display text-3xl">{s.name || "Your shop name"}</div>
            <div className="mt-1 break-words pr-14 text-sm opacity-80">{s.tagline || "A lovely tagline lives here"}</div>
=======
          <div className="relative h-40 bg-gradient-to-br from-royal-300 via-royal-500 to-royal-700 p-5 text-cream">
            <div className="font-display text-3xl">{s.name || "Your shop name"}</div>
            <div className="mt-1 text-sm opacity-80">{s.tagline || "A lovely tagline lives here"}</div>
>>>>>>> origin/main
            <div className="absolute right-4 top-4 grid h-12 w-12 place-items-center overflow-hidden rounded-2xl bg-white/20 text-xl backdrop-blur">
              {s.logoUrl ? <img src={s.logoUrl} className="h-full w-full object-cover" alt="" /> : s.logo}
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3 p-4">
            {["#F3EEE5", "#FFE4EC", "#E0E7FF", "#FEF3C7"].map((c, i) => (
              <div key={i} className="rounded-2xl bg-white p-2 shadow-soft">
                <div className="h-24 rounded-xl" style={{ background: c }} />
                <div className="mt-2 h-3 w-2/3 rounded bg-ink/10" />
                <div className="mt-1 h-2 w-1/3 rounded bg-ink/10" />
              </div>
            ))}
          </div>
        </div>
      </div>
      <div className="mt-3 text-center text-xs text-ink/50">Live preview · updates as you type</div>
    </div>
  );
}
