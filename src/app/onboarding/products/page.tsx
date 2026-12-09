<<<<<<< HEAD
import { redirect } from "next/navigation";
export default function FormerProductStep(){redirect("/onboarding/theme")}
=======
"use client";
import ProductDetailsEditor from "@/components/ProductDetailsEditor";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { loadStore, saveStore, seedDummyProducts, type Product, type ProductDetail } from "@/lib/store";

export default function ProductsStep() {
  const router = useRouter();
  const [products, setProducts] = useState<Product[]>([]);
  const [details,setDetails]=useState<ProductDetail[]>([]);
  const [category, setCategory] = useState("Candles");
  const [draft, setDraft] = useState<{ name: string; price: string; image: string; description: string }>(
    { name: "", price: "", image: "", description: "" }
  );

  useEffect(() => {
    const s = loadStore();
    if (!s) { router.replace("/onboarding/shop"); return; }
    setCategory(s.category);
    setProducts(s.products);
  }, [router]);

  function useDemo() {
    const demo = seedDummyProducts(category);
    setProducts((p) => [...p, ...demo]);
  }

  function addProduct() {
    if (!draft.name.trim() || !draft.price.trim()) return;
    setProducts((p) => [
      ...p,
      {
        id: Math.random().toString(36).slice(2, 9),
        name: draft.name,
        price: Number(draft.price) || 0,
        image: draft.image || "https://images.unsplash.com/photo-1556228720-195a672e8a03?w=900&q=80",
        description: draft.description,
        details,
        inStock: true,
      },
    ]);
    setDraft({ name: "", price: "", image: "", description: "" });
    setDetails([]);
  }

  function remove(id: string) { setProducts((p) => p.filter((x) => x.id !== id)); }

  function next() {
    const s = loadStore();
    if (!s) return;
    saveStore({ ...s, products });
    router.push("/onboarding/theme");
  }

  return (
    <div className="grid gap-10 lg:grid-cols-[1.1fr_1fr] lg:items-start">
      <div className="animate-fade-up">
        <span className="chip mb-4"><span className="h-1.5 w-1.5 rounded-full bg-royal-500" /> A taste of your shop</span>
        <h1 className="font-display text-4xl leading-tight sm:text-5xl">
          Let&apos;s <span className="italic text-gradient">drop in</span> a few products.
        </h1>
        <p className="mt-3 max-w-lg text-ink/70">
          Add your real ones, or use our demo set to see your shop come alive. You can always change everything in the dashboard.
        </p>

        <div className="mt-6 flex flex-wrap gap-2">
          <button onClick={useDemo} className="btn-outline px-4 py-2 text-sm">✨ Use demo {category.toLowerCase()}</button>
          <button onClick={() => setProducts([])} className="btn-ghost px-4 py-2 text-sm">Clear all</button>
        </div>

        <div className="mt-6 rounded-3xl bg-white/70 p-6 shadow-card backdrop-blur sm:p-8">
          <div className="font-display text-xl">Add a product</div>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label">Name</label>
              <input className="input mt-2" placeholder="Vanilla Dream" value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} />
            </div>
            <div>
              <label className="label">Price (₹)</label>
              <input className="input mt-2" placeholder="499" inputMode="numeric" value={draft.price} onChange={(e) => setDraft({ ...draft, price: e.target.value })} />
            </div>
            <div className="sm:col-span-2">
              <label className="label">Image URL (optional)</label>
              <input className="input mt-2" placeholder="https://…" value={draft.image} onChange={(e) => setDraft({ ...draft, image: e.target.value })} />
            </div>
            <div className="sm:col-span-2">
              <label className="label">Description (optional)</label>
              <input className="input mt-2" placeholder="Hand-poured soy wax with warm vanilla notes." value={draft.description} onChange={(e) => setDraft({ ...draft, description: e.target.value })} />
            </div>
          </div>
          <div className="mt-5"><ProductDetailsEditor value={details} onChange={setDetails}/></div>
          <div className="mt-4 flex justify-end">
            <button onClick={addProduct} className="btn-primary px-5 py-2.5 text-sm">Add product</button>
          </div>
        </div>

        <div className="mt-8 flex items-center justify-between">
          <span className="text-xs text-ink/50">{products.length} product{products.length !== 1 ? "s" : ""}</span>
          <button onClick={next} className="btn-primary px-6 py-3">Continue</button>
        </div>
      </div>

      {/* Product preview list */}
      <div className="sticky top-8 animate-fade-up [animation-delay:120ms]">
        <div className="rounded-3xl bg-white/60 p-4 shadow-glow backdrop-blur">
          {products.length === 0 ? (
            <div className="grid place-items-center py-16 text-center">
              <div className="font-display text-2xl text-ink/40">No products yet</div>
              <div className="mt-2 text-sm text-ink/50">Add one or click &ldquo;Use demo&rdquo; ✨</div>
            </div>
          ) : (
            <div className="grid max-h-[560px] gap-3 overflow-y-auto p-1 sm:grid-cols-2">
              {products.map((p) => (
                <div key={p.id} className="group relative overflow-hidden rounded-2xl bg-white shadow-soft">
                  <div className="aspect-square overflow-hidden bg-cream">
                    <img src={p.image} alt={p.name} className="h-full w-full object-cover" />
                  </div>
                  <div className="p-3">
                    <div className="truncate text-sm font-semibold">{p.name}</div>
                    <div className="text-xs text-ink/60">₹{p.price}</div>
                  </div>
                  <button onClick={() => remove(p.id)} className="absolute right-2 top-2 grid h-7 w-7 place-items-center rounded-full bg-white/90 text-xs opacity-0 shadow transition group-hover:opacity-100">×</button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
>>>>>>> origin/main
