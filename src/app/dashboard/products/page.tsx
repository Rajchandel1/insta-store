"use client";
<<<<<<< HEAD
import AsyncButton from "@/components/AsyncButton";
import StyledSelect from "@/components/StyledSelect";
import Pagination,{pageOf} from "@/components/Pagination";
import PageLoading from "@/components/PageLoading";
import SafeImage from "@/components/SafeImage";
import { useEffect, useMemo, useState } from "react";
import ConfirmDialog from "@/components/ConfirmDialog";
import {notify} from "@/lib/feedback";
import ShoppingDialog from "@/components/ShoppingDialog";
import { fileToDataURL } from "@/lib/image";
=======
import { useEffect, useMemo, useState } from "react";
>>>>>>> origin/main
import ProductDetailsEditor from "@/components/ProductDetailsEditor";
import { loadStore, saveStore, type Product, type Store } from "@/lib/store";

export default function ProductsAdminPage() {
  const [store, setStore] = useState<Store | null>(null);
  const [editing, setEditing] = useState<Product | null>(null);
<<<<<<< HEAD
  const [deletion,setDeletion]=useState<{title:string;body:string;run:()=>Promise<boolean|undefined>}|null>(null);
  const [showAdd, setShowAdd] = useState(false);
  const [newCat, setNewCat] = useState("");
  const [productPage,setProductPage]=useState(1);
  const [reviewPage,setReviewPage]=useState(1);
  const [tab, setTab] = useState<"products" | "reviews">("products");
  const [reviewProductId, setReviewProductId] = useState<string | "all">("all");

  useEffect(() => { const refresh = () => setStore(loadStore()); refresh(); window.addEventListener("lume:store:change", refresh); window.addEventListener("storage", refresh); return () => { window.removeEventListener("lume:store:change", refresh); window.removeEventListener("storage", refresh); }; }, []);

  async function persist(next: Store) { if (!await saveStore(next)) return false; setStore(loadStore()); return true; }

  async function toggleStock(id: string) {
    if (!store) return;
    return persist({ ...store, products: store.products.map((p) => (p.id === id ? { ...p, inStock: !p.inStock } : p)) });
  }
  function remove(id: string) {
    if (!store) return;
    setDeletion({title:"Delete product?",body:`Remove ${store.products.find(p=>p.id===id)?.name||"this product"} from your catalog? Existing orders will remain.`,run:async()=>{const latest=loadStore();return latest?persist({...latest,products:latest.products.filter(p=>p.id!==id)}):false}});
  }
  async function save(p: Product) {
    if (!store || !p.name.trim() || !Number.isFinite(p.price) || p.price <= 0) return;
    p = { ...p, name: p.name.trim() };
    const exists = store.products.find((x) => x.id === p.id);
    const products = exists ? store.products.map((x) => (x.id === p.id ? p : x)) : [...store.products, p];
    const cats = p.category && !store.categories.includes(p.category) ? [...store.categories, p.category] : store.categories;
    setEditing(null); setShowAdd(false);setProductPage(Math.ceil(products.length/10));
    if (!await persist({ ...store, products, categories: cats })) {setEditing(p);setShowAdd(true);return;}
    notify("Product saved.","success");
  }
  async function addCategory() {
    if (!store || !newCat.trim()) return;
    if (!await persist({ ...store, categories: Array.from(new Set([...store.categories, newCat.trim()])) })) return;
=======
  const [showAdd, setShowAdd] = useState(false);
  const [newCat, setNewCat] = useState("");
  const [tab, setTab] = useState<"products" | "reviews">("products");
  const [reviewProductId, setReviewProductId] = useState<string | "all">("all");

  useEffect(() => { setStore(loadStore()); }, []);

  function persist(next: Store) { saveStore(next); setStore(next); }

  function toggleStock(id: string) {
    if (!store) return;
    persist({ ...store, products: store.products.map((p) => (p.id === id ? { ...p, inStock: !p.inStock } : p)) });
  }
  function remove(id: string) {
    if (!store) return;
    if (!confirm("Delete this product?")) return;
    persist({ ...store, products: store.products.filter((p) => p.id !== id) });
  }
  function save(p: Product) {
    if (!store) return;
    const exists = store.products.find((x) => x.id === p.id);
    const products = exists ? store.products.map((x) => (x.id === p.id ? p : x)) : [...store.products, p];
    const cats = p.category && !store.categories.includes(p.category) ? [...store.categories, p.category] : store.categories;
    persist({ ...store, products, categories: cats });
    setEditing(null); setShowAdd(false);
  }
  function addCategory() {
    if (!store || !newCat.trim()) return;
    persist({ ...store, categories: Array.from(new Set([...store.categories, newCat.trim()])) });
>>>>>>> origin/main
    setNewCat("");
  }
  function removeCategory(c: string) {
    if (!store) return;
<<<<<<< HEAD
    setDeletion({title:"Remove category?",body:`Remove ${c}? Products in this category will remain in your catalog.`,run:async()=>{const latest=loadStore();return latest?persist({...latest,categories:latest.categories.filter(x=>x!==c),products:latest.products.map(p=>p.category===c?{...p,category:undefined}:p)}):false}});
  }
  function deleteReview(productId: string, reviewId: string) {
    if (!store) return;
    setDeletion({title:"Remove review?",body:"This review will be removed from the product page.",run:async()=>{const latest=loadStore();return latest?persist({...latest,products:latest.products.map(p=>p.id===productId?{...p,reviews:(p.reviews||[]).filter(r=>r.id!==reviewId)}:p)}):false}});
=======
    persist({ ...store, categories: store.categories.filter((x) => x !== c), products: store.products.map((p) => p.category === c ? { ...p, category: undefined } : p) });
  }
  function deleteReview(productId: string, reviewId: string) {
    if (!store) return;
    persist({
      ...store,
      products: store.products.map((p) => p.id === productId ? { ...p, reviews: (p.reviews || []).filter((r) => r.id !== reviewId) } : p),
    });
>>>>>>> origin/main
  }

  const allReviews = useMemo(() => {
    if (!store) return [];
    const list: Array<{ productId: string; productName: string; productImage: string; r: NonNullable<Product["reviews"]>[number] }> = [];
    store.products.forEach((p) => {
      (p.reviews || []).forEach((r) => list.push({ productId: p.id, productName: p.name, productImage: p.image, r }));
    });
    return list
      .filter((x) => reviewProductId === "all" ? true : x.productId === reviewProductId)
      .sort((a, b) => +new Date(b.r.date) - +new Date(a.r.date));
  }, [store, reviewProductId]);

<<<<<<< HEAD
  if (!store) return <PageLoading/>;
=======
  if (!store) return null;
>>>>>>> origin/main

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <div className="text-sm text-ink/50">Manage</div>
          <h1 className="font-display text-3xl sm:text-4xl">Products</h1>
        </div>
<<<<<<< HEAD
        <div className="flex w-full flex-wrap items-center justify-between gap-2">
          <div className="flex min-w-0 flex-1 gap-1 rounded-2xl bg-ink/5 p-1 text-sm sm:flex-none">
            <AsyncButton onClick={() => setTab("products")} aria-pressed={tab==="products"} className={`flex-1 rounded-xl px-4 py-3 transition ${tab === "products" ? "bg-white shadow" : "text-ink/60"}`}>Catalog</AsyncButton>
            <AsyncButton onClick={() => setTab("reviews")} aria-pressed={tab==="reviews"} className={`flex-1 rounded-xl px-4 py-3 transition ${tab === "reviews" ? "bg-white shadow" : "text-ink/60"}`}>
              Reviews · {store.products.reduce((s, p) => s + (p.reviews?.length || 0), 0)}
            </AsyncButton>
          </div>
          {tab === "products" && (
            <AsyncButton onClick={() => { setEditing({ id: Math.random().toString(36).slice(2,9), name: "", price: 0, image: "", inStock: true }); setShowAdd(true); }} className="btn-primary px-4 py-2 text-sm">+ Add</AsyncButton>
=======
        <div className="flex gap-2">
          <div className="flex gap-1 rounded-full bg-ink/5 p-1 text-xs">
            <button onClick={() => setTab("products")} className={`rounded-full px-3 py-1.5 transition ${tab === "products" ? "bg-white shadow" : "text-ink/60"}`}>Catalog</button>
            <button onClick={() => setTab("reviews")} className={`rounded-full px-3 py-1.5 transition ${tab === "reviews" ? "bg-white shadow" : "text-ink/60"}`}>
              Reviews · {store.products.reduce((s, p) => s + (p.reviews?.length || 0), 0)}
            </button>
          </div>
          {tab === "products" && (
            <button onClick={() => { setEditing({ id: Math.random().toString(36).slice(2,9), name: "", price: 0, image: "", inStock: true }); setShowAdd(true); }} className="btn-primary px-4 py-2 text-sm">+ Add</button>
>>>>>>> origin/main
          )}
        </div>
      </div>

      {tab === "products" ? (
        <>
          {/* Categories */}
          <div className="rounded-3xl bg-white p-5 shadow-card">
            <div className="text-xs uppercase tracking-wider text-ink/50">Categories</div>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              {store.categories.map((c) => (
                <span key={c} className="inline-flex items-center gap-2 rounded-full bg-cream px-3 py-1.5 text-sm">
                  {c}
<<<<<<< HEAD
                  <AsyncButton onClick={() => removeCategory(c)} className="text-ink/40 hover:text-rose-500">×</AsyncButton>
                </span>
              ))}
              <div className="flex min-w-0 max-w-full items-center gap-2">
                <input className="input !py-1.5 !text-sm" placeholder="New category" value={newCat} onChange={(e) => setNewCat(e.target.value)} />
                <AsyncButton onClick={addCategory} className="btn-outline px-3 py-1.5 text-sm">Add</AsyncButton>
=======
                  <button onClick={() => removeCategory(c)} className="text-ink/40 hover:text-rose-500">×</button>
                </span>
              ))}
              <div className="flex items-center gap-2">
                <input className="input !py-1.5 !text-sm" placeholder="New category" value={newCat} onChange={(e) => setNewCat(e.target.value)} />
                <button onClick={addCategory} className="btn-outline px-3 py-1.5 text-sm">Add</button>
>>>>>>> origin/main
              </div>
            </div>
          </div>

          {/* Product grid */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
<<<<<<< HEAD
            {pageOf(store.products,productPage,10).items.map((p) => (
              <div key={p.id} className="overflow-hidden rounded-3xl bg-white shadow-card transition hover:shadow-glow">
                <div className="relative aspect-square overflow-hidden bg-cream">
                  <SafeImage src={p.image} alt={p.name} className="h-full w-full object-cover" />
=======
            {store.products.map((p) => (
              <div key={p.id} className="overflow-hidden rounded-3xl bg-white shadow-card transition hover:shadow-glow">
                <div className="relative aspect-square overflow-hidden bg-cream">
                  <img src={p.image} alt={p.name} className="h-full w-full object-cover" />
>>>>>>> origin/main
                  {!p.inStock && <div className="absolute inset-0 grid place-items-center bg-ink/50 text-cream"><span className="rounded-full bg-cream/20 px-3 py-1 text-xs backdrop-blur">Out of stock</span></div>}
                  {p.category && <span className="absolute left-3 top-3 chip backdrop-blur">{p.category}</span>}
                </div>
                <div className="p-4">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="truncate font-semibold">{p.name}</div>
<<<<<<< HEAD
                      <div className="text-sm text-ink/60">{store.currency}{p.price} · {p.reviews?.length || 0} reviews</div>
=======
                      <div className="text-sm text-ink/60">₹{p.price} · {p.reviews?.length || 0} reviews</div>
>>>>>>> origin/main
                    </div>
                  </div>

                  {/* Stock toggle with text */}
                  <div className="mt-3 flex items-center justify-between rounded-2xl bg-cream/70 px-3 py-2">
                    <span className={`text-xs font-semibold ${p.inStock ? "text-emerald-700" : "text-rose-700"}`}>
                      {p.inStock ? "● In stock" : "● Out of stock"}
                    </span>
<<<<<<< HEAD
                    <AsyncButton
                      type="button"
                      role="switch"
                      aria-label={`Stock status for ${p.name}`}
=======
                    <button
                      type="button"
                      role="switch"
>>>>>>> origin/main
                      aria-checked={p.inStock}
                      data-on={p.inStock}
                      onClick={() => toggleStock(p.id)}
                      className="switch"
                    />
                  </div>

                  <div className="mt-3 flex gap-2">
<<<<<<< HEAD
                    <AsyncButton onClick={() => { setEditing(p); setShowAdd(true); }} className="btn-outline flex-1 py-2 text-xs">Edit</AsyncButton>
                    <AsyncButton onClick={() => remove(p.id)} className="btn-ghost flex-1 py-2 text-xs text-rose-600 hover:bg-rose-50">Delete</AsyncButton>
=======
                    <button onClick={() => { setEditing(p); setShowAdd(true); }} className="btn-outline flex-1 py-2 text-xs">Edit</button>
                    <button onClick={() => remove(p.id)} className="btn-ghost flex-1 py-2 text-xs text-rose-600 hover:bg-rose-50">Delete</button>
>>>>>>> origin/main
                  </div>
                </div>
              </div>
            ))}
            {store.products.length === 0 && <div className="col-span-full rounded-3xl bg-white p-12 text-center text-ink/50">No products yet. Click &ldquo;+ Add&rdquo;.</div>}
          </div>
<<<<<<< HEAD
          <Pagination total={store.products.length} page={productPage} size={10} onChange={setProductPage}/>
=======
>>>>>>> origin/main
        </>
      ) : (
        <>
          {/* Reviews tab */}
          <div className="flex flex-wrap items-center gap-2">
<<<<<<< HEAD
            <AsyncButton onClick={() => {setReviewProductId("all");setReviewPage(1)}} className={`rounded-full border px-3 py-1.5 text-sm transition ${reviewProductId === "all" ? "border-ink bg-ink text-cream" : "border-ink/10 bg-white text-ink/70"}`}>All</AsyncButton>
            {store.products.filter((p) => (p.reviews?.length || 0) > 0).map((p) => (
              <AsyncButton key={p.id} onClick={() => {setReviewProductId(p.id);setReviewPage(1)}} className={`flex items-center gap-2 rounded-full border px-3 py-1.5 text-sm transition ${reviewProductId === p.id ? "border-ink bg-ink text-cream" : "border-ink/10 bg-white text-ink/70"}`}>
                <SafeImage src={p.image} alt="" className="h-5 w-5 rounded-full object-cover" />
                {p.name} <span className="opacity-60">· {p.reviews!.length}</span>
              </AsyncButton>
=======
            <button onClick={() => setReviewProductId("all")} className={`rounded-full border px-3 py-1.5 text-sm transition ${reviewProductId === "all" ? "border-ink bg-ink text-cream" : "border-ink/10 bg-white text-ink/70"}`}>All</button>
            {store.products.filter((p) => (p.reviews?.length || 0) > 0).map((p) => (
              <button key={p.id} onClick={() => setReviewProductId(p.id)} className={`flex items-center gap-2 rounded-full border px-3 py-1.5 text-sm transition ${reviewProductId === p.id ? "border-ink bg-ink text-cream" : "border-ink/10 bg-white text-ink/70"}`}>
                <img src={p.image} alt="" className="h-5 w-5 rounded-full object-cover" />
                {p.name} <span className="opacity-60">· {p.reviews!.length}</span>
              </button>
>>>>>>> origin/main
            ))}
          </div>

          <div className="space-y-3">
            {allReviews.length === 0 ? (
              <div className="rounded-3xl bg-white p-12 text-center text-ink/50">No reviews yet. Encourage your customers to leave one ⭐</div>
<<<<<<< HEAD
            ) : pageOf(allReviews,reviewPage,10).items.map(({ productId, productName, productImage, r }) => (
              <div key={r.id} className="flex gap-3 rounded-3xl bg-white p-4 shadow-card">
                <SafeImage src={productImage} alt="" className="h-14 w-14 shrink-0 rounded-2xl object-cover" />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
=======
            ) : allReviews.map(({ productId, productName, productImage, r }) => (
              <div key={r.id} className="flex gap-3 rounded-3xl bg-white p-4 shadow-card">
                <img src={productImage} alt="" className="h-14 w-14 shrink-0 rounded-2xl object-cover" />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
>>>>>>> origin/main
                    <div className="truncate">
                      <span className="font-semibold">{r.author}</span>
                      <span className="ml-2 text-xs text-ink/50">on {productName}</span>
                    </div>
                    <div className="shrink-0 text-sm text-amber-500">{"★".repeat(r.rating)}<span className="opacity-30">{"★".repeat(5 - r.rating)}</span></div>
                  </div>
                  <div className="mt-1 text-sm text-ink/80">{r.text}</div>
                  <div className="mt-1 flex items-center justify-between">
                    <div className="text-[11px] text-ink/40">{new Date(r.date).toLocaleDateString()}</div>
<<<<<<< HEAD
                    <AsyncButton onClick={() => deleteReview(productId, r.id)} className="text-[11px] text-rose-600 hover:underline">Remove</AsyncButton>
=======
                    <button onClick={() => deleteReview(productId, r.id)} className="text-[11px] text-rose-600 hover:underline">Remove</button>
>>>>>>> origin/main
                  </div>
                </div>
              </div>
            ))}
          </div>
<<<<<<< HEAD
          <Pagination total={allReviews.length} page={reviewPage} size={10} onChange={setReviewPage}/>
        </>
      )}

      {deletion&&<ConfirmDialog title={deletion.title} body={deletion.body} onClose={()=>setDeletion(null)} onConfirm={async()=>{if(await deletion.run()){setDeletion(null);notify("Item removed successfully.","success")}}}/>}
      {showAdd && editing && (
        <ProductModal
          product={editing}
          categories={store.categories} currency={store.currency}
=======
        </>
      )}

      {showAdd && editing && (
        <ProductModal
          product={editing}
          categories={store.categories}
>>>>>>> origin/main
          onClose={() => { setShowAdd(false); setEditing(null); }}
          onSave={save}
        />
      )}
    </div>
  );
}

<<<<<<< HEAD
function ProductModal({ product, categories, currency, onClose, onSave }: { product: Product; categories: string[]; currency: string; onClose: () => void; onSave: (p: Product) => Promise<void> }) {
  const [p, setP] = useState<Product>(product);
  const [uploading,setUploading]=useState(false);
  const [imageError,setImageError]=useState("");
  async function uploadImage(e:React.ChangeEvent<HTMLInputElement>){const file=e.target.files?.[0];if(!file)return;setUploading(true);setImageError("");try{const image=await fileToDataURL(file,1000,0.82);setP(prev=>({...prev,image}));}catch(error){setImageError(error instanceof Error?error.message:"Image upload failed.");}finally{setUploading(false);e.target.value="";}}
  return (
    <ShoppingDialog label="Edit product" onClose={onClose}>
      <div className="max-h-[92dvh] overflow-y-auto w-full max-w-lg rounded-t-[28px] bg-cream p-6 shadow-glow sm:rounded-[28px]" onClick={(e) => e.stopPropagation()}>
        <div className="mb-4 flex items-center justify-between">
          <div className="font-display text-2xl">{product.name ? "Edit product" : "New product"}</div>
          <AsyncButton onClick={onClose} aria-label="Close product editor" className="grid h-11 w-11 place-items-center rounded-full bg-white shadow">×</AsyncButton>
        </div>
        <div className="space-y-4">
          <div><label className="label">Name</label><input className="input mt-2" value={p.name} onChange={(e) => setP({ ...p, name: e.target.value })} /></div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div><label className="label">Price ({currency})</label><input className="input mt-2" type="number" min="0.01" step="any" inputMode="decimal" value={p.price || ""} onChange={(e) => setP({ ...p, price: Number(e.target.value) || 0 })} /></div>
            <div>
              <label className="label">Category</label>
              <StyledSelect className="input mt-2" value={p.category || ""} onChange={(e) => setP({ ...p, category: e.target.value || undefined })}>
                <option value="">— none —</option>
                {categories.map((c) => <option key={c} value={c}>{c}</option>)}
              </StyledSelect>
            </div>
          </div>
          <div><label className="label">Product image</label>{p.image&&<SafeImage src={p.image} alt="Product preview" className="mt-2 h-24 w-24 rounded-xl object-cover"/>}<input type="file" accept="image/*" aria-label="Upload product image" className="mt-2 block w-full text-sm" onChange={uploadImage} disabled={uploading}/><input aria-label="Image URL" className="input mt-2" placeholder="Or paste image URL" value={p.image.startsWith("data:")?"":p.image} onChange={(e) => setP({ ...p, image: e.target.value })} />{uploading&&<p role="status" className="mt-1 text-sm">Optimizing image…</p>}{imageError&&<p role="alert" className="mt-1 text-sm text-rose-700">{imageError}</p>}</div>
=======
function ProductModal({ product, categories, onClose, onSave }: { product: Product; categories: string[]; onClose: () => void; onSave: (p: Product) => void }) {
  const [p, setP] = useState<Product>(product);
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-ink/40 backdrop-blur-sm sm:items-center" onClick={onClose}>
      <div className="max-h-[92dvh] overflow-y-auto w-full max-w-lg rounded-t-[28px] bg-cream p-6 shadow-glow sm:rounded-[28px]" onClick={(e) => e.stopPropagation()}>
        <div className="mb-4 flex items-center justify-between">
          <div className="font-display text-2xl">{product.name ? "Edit product" : "New product"}</div>
          <button onClick={onClose} className="grid h-9 w-9 place-items-center rounded-full bg-white shadow">×</button>
        </div>
        <div className="space-y-4">
          <div><label className="label">Name</label><input className="input mt-2" value={p.name} onChange={(e) => setP({ ...p, name: e.target.value })} /></div>
          <div className="grid grid-cols-2 gap-3">
            <div><label className="label">Price (₹)</label><input className="input mt-2" inputMode="numeric" value={p.price} onChange={(e) => setP({ ...p, price: Number(e.target.value) || 0 })} /></div>
            <div>
              <label className="label">Category</label>
              <select className="input mt-2" value={p.category || ""} onChange={(e) => setP({ ...p, category: e.target.value || undefined })}>
                <option value="">— none —</option>
                {categories.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
          </div>
          <div><label className="label">Image URL</label><input className="input mt-2" value={p.image} onChange={(e) => setP({ ...p, image: e.target.value })} /></div>
>>>>>>> origin/main
          <div><label className="label">Description</label><textarea className="input mt-2 min-h-24" value={p.description || ""} onChange={(e) => setP({ ...p, description: e.target.value })} /></div>
          <ProductDetailsEditor value={p.details} onChange={details=>setP({...p,details})}/>
          <div className="flex items-center justify-between rounded-2xl bg-white px-3 py-2">
            <span className={`text-xs font-semibold ${p.inStock ? "text-emerald-700" : "text-rose-700"}`}>
              {p.inStock ? "● In stock" : "● Out of stock"}
            </span>
<<<<<<< HEAD
            <AsyncButton type="button" data-on={p.inStock} role="switch" aria-label="Product in stock" aria-checked={p.inStock} onClick={() => setP({ ...p, inStock: !p.inStock })} className="switch" />
          </div>
        </div>
        <div className="mt-6 flex gap-3">
          <AsyncButton onClick={onClose} className="btn-ghost flex-1 py-3">Cancel</AsyncButton>
          <AsyncButton onClick={() => onSave(p)} className="btn-primary flex-1 py-3" disabled={uploading || !p.name.trim() || !Number.isFinite(p.price) || p.price <= 0}>Save</AsyncButton>
        </div>
      </div>
    </ShoppingDialog>
=======
            <button type="button" data-on={p.inStock} onClick={() => setP({ ...p, inStock: !p.inStock })} className="switch" />
          </div>
        </div>
        <div className="mt-6 flex gap-3">
          <button onClick={onClose} className="btn-ghost flex-1 py-3">Cancel</button>
          <button onClick={() => onSave(p)} className="btn-primary flex-1 py-3" disabled={!p.name.trim() || !p.price}>Save</button>
        </div>
      </div>
    </div>
>>>>>>> origin/main
  );
}
