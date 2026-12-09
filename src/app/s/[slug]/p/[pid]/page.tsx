<<<<<<< HEAD
import {notFound} from "next/navigation";
import {publicStore,serialize} from "@/server/repositories/stores";
import ProductClient from "./ProductClient";
import type {Store} from "@/lib/store";
export const dynamic="force-dynamic";
export default async function Page({params}:{params:Promise<{slug:string;pid:string}>}){const keys=await params;const s=await publicStore(keys.slug);if(!s||!s.products.some(p=>p.id===keys.pid))notFound();return <ProductClient key={`${keys.slug}/${keys.pid}`} params={keys} initial={serialize(s) as unknown as Store}/>;}
=======
"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { loadStore, saveStore, type Product, type Review, type Store } from "@/lib/store";
import { fireNotification, playChime } from "@/lib/notify";
import { createPortal } from "react-dom";
import ShoppingDialog from "@/components/ShoppingDialog";
import Confetti from "@/components/Confetti";
import { ProductTemplate } from "@/components/StoreTemplate";
import ProductGallery from "@/components/templates/ProductGallery";
import { ProductDetails } from "@/components/templates/shared";
import { templatePalette } from "@/components/templates/registry";

export default function ProductPage({ params }: { params: { slug: string; pid: string } }) {
  const [store, setStore] = useState<Store | null>(null);
  const [showOrder, setShowOrder] = useState(false);
  const [showReview, setShowReview] = useState(false);
  const [celebrate, setCelebrate] = useState(false);

  const [loaded,setLoaded]=useState(false);
  useEffect(() => { const saved=loadStore();setStore(saved?.slug===params.slug?saved:null);setLoaded(true); }, [params.slug]);

  if (!loaded) return <main className="grid min-h-screen place-items-center bg-cream">Loading the piece…</main>;
  if (!store) return <main className="grid min-h-screen place-items-center bg-cream"><Link href="/">Store not found · Back to Lumé</Link></main>;
  const product = store.products.find((p) => p.id === params.pid);
  if (!product) return (
    <main className="grid min-h-screen place-items-center bg-cream"><div className="text-center"><div className="font-display text-3xl">Product not found</div><Link href={`/${params.slug}`} className="btn-outline mt-4 px-4 py-2">← Back</Link></div></main>
  );

  const t = templatePalette(store.theme);
  const reviews = product.reviews || [];
  const avg = reviews.length ? reviews.reduce((s, r) => s + r.rating, 0) / reviews.length : 0;

  function placeOrder(customer: { name: string; phone: string; address: string; notes?: string }, qty: number, channel: "whatsapp" | "form") {
    if (!store || !product || !product.inStock) return;
    const order = {
      id: Math.random().toString(36).slice(2, 9),
      productId: product.id,
      productName: product.name,
      qty,
      total: product.price * qty,
      customer,
      status: "new" as const,
      createdAt: new Date().toISOString(),
      channel,
    };
    const updated = { ...store, orders: [order, ...store.orders] };
    saveStore(updated);
    setStore(updated);
    setShowOrder(false);
    setCelebrate(true);
    setTimeout(() => setCelebrate(false), 4500);

    // Notify the shop owner (browser notification + soft chime)
    fireNotification(`New order · ${store.name} ✨`, `${customer.name} · ${product.name} × ${qty} · ${store.currency}${product.price * qty}`);
    playChime();

    if (channel === "whatsapp" && store.phone) {
      const msg = [`Hi ${store.name}!`, "", "I'd like to order:", `${product.name} × ${qty} = ${store.currency}${product.price * qty}`, "", `Name: ${customer.name}`, `Phone: ${customer.phone}`, `Address: ${customer.address}`, customer.notes ? `Notes: ${customer.notes}` : ""].filter(Boolean).join("\n");
      window.open(`https://wa.me/${store.phone.replace(/\D/g, "")}?text=${encodeURIComponent(msg)}`, "_blank", "noopener,noreferrer");
    }
  }

  function submitReview(r: Omit<Review, "id" | "date">) {
    if (!store || !product) return;
    const review: Review = { ...r, id: Math.random().toString(36).slice(2, 9), date: new Date().toISOString() };
    const updated = {
      ...store,
      products: store.products.map((p) => p.id === product.id ? { ...p, reviews: [review, ...(p.reviews || [])] } : p),
    };
    saveStore(updated); setStore(updated); setShowReview(false);
  }

  const info = <div className="product-info"><span className="boutique-kicker">{product.category || store.category}</span><h1>{product.name}</h1><div className="product-price-line"><span>{store.currency}{product.price.toLocaleString("en-IN")}</span><span className="stock-note">{product.inStock ? "Available" : "Sold out"}</span>{reviews.length>0&&<span className="product-rating">★ {avg.toFixed(1)} · {reviews.length} reviews</span>}</div>{product.description&&<p className="product-description">{product.description}</p>}<ProductDetails product={product}/><div className="product-actions"><button className="product-order-button" disabled={!product.inStock} onClick={()=>setShowOrder(true)}>{product.inStock?"Order this piece ↗":"Currently sold out"}</button><button className="product-review-button" onClick={()=>setShowReview(true)}>Write a review</button></div></div>;
  const reviewSection=<div className="product-reviews"><h2>Words from our customers</h2>{!reviews.length&&<p>No reviews yet. Share your thoughts after trying this piece.</p>}<div className="product-review-list">{reviews.map(r=><article key={r.id} className="product-review"><header><strong>{r.author}</strong><span aria-label={r.rating+" out of 5 stars"}>{"★".repeat(r.rating)}{"☆".repeat(5-r.rating)}</span></header><p>{r.text}</p><time dateTime={r.date}>{new Date(r.date).toLocaleDateString("en-IN")}</time></article>)}</div></div>;
  return <>
    {celebrate&&<Confetti count={60} duration={4000}/>}
    <ProductTemplate store={store} product={product} gallery={<ProductGallery key={product.id} product={product}/>} info={info} reviews={reviewSection}/>
    {createPortal(<div className="mobile-product-order" style={{background:t.surface,color:t.text,borderColor:t.text+"30"}}><button disabled={!product.inStock} style={{background:t.accent,color:t.bg}} onClick={()=>setShowOrder(true)}>{product.inStock?`Order · ${store.currency}${product.price.toLocaleString("en-IN")}`:"Sold out"}</button></div>,document.body)}
    {showOrder&&<OrderSheet product={product} store={store} theme={t} onClose={()=>setShowOrder(false)} onSubmit={placeOrder}/>}
    {showReview&&<ReviewSheet theme={t} onClose={()=>setShowReview(false)} onSubmit={submitReview}/>}
  </>;
}

function OrderSheet({ product, store, theme: t, onClose, onSubmit }: { product: Product; store: Store; theme: any; onClose: () => void; onSubmit: (c: { name: string; phone: string; address: string; notes?: string }, qty: number, channel: "whatsapp" | "form") => void }) {
  const [qty, setQty] = useState(1);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [notes, setNotes] = useState("");
  const valid = name.trim() && phone.trim() && address.trim();

  return (
    <ShoppingDialog label="Checkout" onClose={onClose}>
      <div className="max-h-[92dvh] overflow-y-auto w-full max-w-md rounded-t-[28px] p-6 shadow-glow sm:rounded-[28px]" style={{ background: t.surface, color: t.text }} onClick={(e) => e.stopPropagation()}>
        <div className="mb-4 flex items-start justify-between gap-3">
          <div>
            <div className="text-xs uppercase tracking-wider opacity-60">Checkout</div>
            <div className="font-display text-2xl" style={{ fontFamily: t.fontDisplay }}>{product.name}</div>
          </div>
          <button onClick={onClose} aria-label="Close dialog" className="grid h-11 w-11 shrink-0 place-items-center rounded-full" style={{ background: `${t.text}10` }}>×</button>
        </div>

        <div className="mb-4 flex items-center justify-between rounded-2xl p-3" style={{ background: `${t.text}08` }}>
          <span className="text-sm">Quantity</span>
          <div className="flex items-center gap-3">
            <button aria-label="Decrease quantity" onClick={() => setQty(Math.max(1, qty - 1))} className="grid h-11 w-11 place-items-center rounded-full" style={{ background: `${t.text}10` }}>−</button>
            <span className="w-6 text-center font-semibold">{qty}</span>
            <button aria-label="Increase quantity" onClick={() => setQty(qty + 1)} className="grid h-11 w-11 place-items-center rounded-full" style={{ background: `${t.text}10` }}>+</button>
          </div>
        </div>

        <div className="space-y-3">
          <input className="w-full rounded-2xl border px-4 py-3 outline-none" style={{ background: t.bg, color: t.text, borderColor: `${t.text}20` }} aria-label="Your name" placeholder="Your name" value={name} onChange={(e) => setName(e.target.value)} />
          <input className="w-full rounded-2xl border px-4 py-3 outline-none" style={{ background: t.bg, color: t.text, borderColor: `${t.text}20` }} aria-label="Phone number" type="tel" placeholder="Phone number" value={phone} onChange={(e) => setPhone(e.target.value)} />
          <textarea className="min-h-20 w-full rounded-2xl border px-4 py-3 outline-none" style={{ background: t.bg, color: t.text, borderColor: `${t.text}20` }} aria-label="Delivery address" placeholder="Delivery address" value={address} onChange={(e) => setAddress(e.target.value)} />
          <input className="w-full rounded-2xl border px-4 py-3 outline-none" style={{ background: t.bg, color: t.text, borderColor: `${t.text}20` }} aria-label="Notes (optional)" placeholder="Notes (optional)" value={notes} onChange={(e) => setNotes(e.target.value)} />
        </div>

        <div className="mt-4 flex items-center justify-between">
          <span className="text-sm opacity-70">Total</span>
          <span className="font-display text-2xl" style={{ fontFamily: t.fontDisplay }}>{store.currency}{product.price * qty}</span>
        </div>

        <div className="mt-4 grid gap-2">
          <button disabled={!valid || !store.phone} onClick={() => onSubmit({ name, phone, address, notes }, qty, "whatsapp")} className="rounded-full py-3 text-sm font-medium disabled:opacity-50" style={{ background: t.accent, color: t.bg }}>
            💬 Send via WhatsApp
          </button>
          <button disabled={!valid} onClick={() => onSubmit({ name, phone, address, notes }, qty, "form")} className="rounded-full border py-3 text-sm disabled:opacity-50" style={{ borderColor: `${t.text}30`, color: t.text }}>
            Place order
          </button>
        </div>
      </div>
    </ShoppingDialog>
  );
}

function ReviewSheet({ theme: t, onClose, onSubmit }: { theme: any; onClose: () => void; onSubmit: (r: { author: string; rating: number; text: string }) => void }) {
  const [author, setAuthor] = useState("");
  const [rating, setRating] = useState(5);
  const [text, setText] = useState("");
  return (
    <ShoppingDialog label="Write a review" onClose={onClose}>
      <div className="w-full max-w-md rounded-t-[28px] p-6 shadow-glow sm:rounded-[28px]" style={{ background: t.surface, color: t.text }} onClick={(e) => e.stopPropagation()}>
        <div className="mb-4 flex items-center justify-between">
          <div className="font-display text-2xl" style={{ fontFamily: t.fontDisplay }}>Write a review</div>
          <button onClick={onClose} aria-label="Close dialog" className="grid h-11 w-11 shrink-0 place-items-center rounded-full" style={{ background: `${t.text}10` }}>×</button>
        </div>
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            {[1,2,3,4,5].map((n) => (
              <button key={n} aria-label={`${n} stars`} aria-pressed={rating===n} onClick={() => setRating(n)} className="grid h-11 w-11 place-items-center text-3xl" style={{ color: n <= rating ? t.accent : `${t.text}30` }}>★</button>
            ))}
          </div>
          <input className="w-full rounded-2xl border px-4 py-3 outline-none" style={{ background: t.bg, color: t.text, borderColor: `${t.text}20` }} aria-label="Your name" placeholder="Your name" value={author} onChange={(e) => setAuthor(e.target.value)} />
          <textarea className="min-h-24 w-full rounded-2xl border px-4 py-3 outline-none" style={{ background: t.bg, color: t.text, borderColor: `${t.text}20` }} aria-label="Your review" placeholder="What did you love?" value={text} onChange={(e) => setText(e.target.value)} />
          <button disabled={!author.trim() || !text.trim()} onClick={() => onSubmit({ author, rating, text })} className="w-full rounded-full py-3 text-sm font-medium disabled:opacity-50" style={{ background: t.accent, color: t.bg }}>Post review</button>
        </div>
      </div>
    </ShoppingDialog>
  );
}

function WhatsappIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
      <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 2.09.55 4.04 1.5 5.74L2 22l4.49-1.59a9.9 9.9 0 005.55 1.69h.01c5.46 0 9.91-4.45 9.91-9.91S17.5 2 12.04 2zm4.45 11.96c-.24-.12-1.45-.72-1.67-.8-.22-.08-.39-.12-.55.12s-.63.8-.77.96c-.14.17-.28.18-.52.06-.24-.12-1.03-.38-1.96-1.2-.72-.65-1.21-1.45-1.35-1.69-.14-.24-.02-.37.1-.49.1-.1.24-.28.36-.42.12-.14.16-.24.24-.39.08-.16.04-.3-.02-.42-.06-.12-.55-1.32-.75-1.81-.2-.48-.4-.41-.55-.42-.14-.01-.31-.01-.47-.01-.16 0-.42.06-.64.3-.22.24-.84.82-.84 2 0 1.18.86 2.32.98 2.48.12.16 1.69 2.58 4.1 3.62.57.25 1.02.4 1.37.51.58.18 1.1.16 1.52.1.46-.07 1.45-.59 1.65-1.16.2-.57.2-1.06.14-1.16-.06-.1-.22-.16-.46-.28z"/>
    </svg>
  );
}
>>>>>>> origin/main
