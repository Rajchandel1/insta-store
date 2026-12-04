"use client";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { loadStore, saveStore, type Theme, type Store } from "@/lib/store";
import StoreTemplate from "@/components/StoreTemplate";
import ThemePicker from "@/components/ThemePicker";
import HeroImageEditor from "@/components/HeroImageEditor";


export default function ThemeStep() {
  const router = useRouter();
  const [store, setStore] = useState<Store | null>(null);
  const [selected, setSelected] = useState<Theme>("coquette");


  useEffect(() => {
    const s = loadStore();
    if (!s) { router.replace("/onboarding/shop"); return; }
    setStore(s);
    setSelected(s.theme || "coquette");
  }, [router]);

  function next() {
    if (!store) return;
    saveStore({ ...store, theme: selected });
    router.push("/onboarding/live");
  }

  if (!store) return null;
  const preview: Store = { ...store, theme: selected };

  return (
    <div className="grid gap-10 lg:grid-cols-[0.95fr_1.05fr] lg:items-start">
      <div className="animate-fade-up">
        <span className="chip mb-4"><span className="h-1.5 w-1.5 rounded-full bg-royal-500" /> Almost there</span>
        <h1 className="font-display text-4xl leading-tight sm:text-5xl">
          Find your <span className="italic text-gradient">signature</span>.
        </h1>
        <p className="mt-3 text-ink/70">Six independent boutique templates. Pick a layout that feels like your brand, then explore the full live preview.</p>

        <div className="mt-6 rounded-3xl bg-white p-5"><HeroImageEditor value={store.banner} position={store.bannerPosition} onChange={banner=>setStore({...store,banner})} onPositionChange={bannerPosition=>setStore({...store,bannerPosition})}/></div>

        {/* Themes */}
        <div className="mt-6"><ThemePicker store={store} value={selected} onSelect={setSelected}/></div>

        <div className="mt-8 flex items-center justify-between">
          <button onClick={() => router.back()} className="btn-ghost px-4 py-2 text-sm">← Back</button>
          <button onClick={next} className="btn-primary px-6 py-3">Launch my store →</button>
        </div>
      </div>

      {/* Live preview */}
      <div className="sticky top-8 animate-fade-up [animation-delay:120ms]">
        <div className="overflow-hidden rounded-[28px] bg-white/60 p-3 shadow-glow backdrop-blur">
          <div className="overflow-hidden rounded-3xl">
            <div className="max-h-[78vh] overflow-y-auto"><StoreTemplate key={selected} store={preview} preview /></div>
          </div>
        </div>
        <div className="mt-3 text-center text-xs text-ink/50">Full template preview · scroll to explore</div>
      </div>
    </div>
  );
}
