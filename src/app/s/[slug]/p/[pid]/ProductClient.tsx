"use client";
import AsyncButton from "@/components/AsyncButton";
import {notify} from "@/lib/feedback";
import Link from "next/link";
import { useEffect, useState, useRef } from "react";
import { publicRequest, type Product, type Review, type Store } from "@/lib/store";
import {checkoutRequestId,finishCheckout,receiptSchema,rememberReceipt,whatsappOrderUrl} from "@/lib/order-receipt";
import { createPortal } from "react-dom";
import ShoppingDialog from "@/components/ShoppingDialog";
import { ProductTemplate } from "@/components/StoreTemplate";
import ProductGallery from "@/components/templates/ProductGallery";
import { ProductDetails } from "@/components/templates/shared";
import { templatePalette } from "@/components/templates/registry";

export default function ProductPage({ params,initial }: { params: { slug: string; pid: string };initial:Store }) {
  const [store, setStore] = useState<Store | null>(initial);
  const [showOrder, setShowOrder] = useState(false);
  const [showReview, setShowReview] = useState(false);

  const submitting=useRef(false);
  const [loaded,setLoaded]=useState(false);
  useEffect(()=>setLoaded(true),[]);
  useEffect(() => { setShowOrder(false); setShowReview(false); }, [params.slug, params.pid]);


  if (!store) return <main className="grid min-h-screen place-items-center bg-cream"><Link href="/">Store not found · Back to Lumé</Link></main>;
  const product = store.products.find((p) => p.id === params.pid);
  if (!product) return (
    <main className="grid min-h-screen place-items-center bg-cream"><div className="text-center"><div className="font-display text-3xl">Product not found</div><Link href={`/${params.slug}`} className="btn-outline mt-4 px-4 py-2">← Back</Link></div></main>
  );

  const t = templatePalette(store.theme);
  const reviews = product.reviews || [];
  const avg = reviews.length ? reviews.reduce((s, r) => s + r.rating, 0) / reviews.length : 0;

  async function placeOrder(customer: { name: string; phone: string; address: string; notes?: string }, qty: number):Promise<boolean> {
    if (!store || !product || !product.inStock || !validPhone(store.phone) || submitting.current) return false;
    submitting.current=true;
    try{
      const payload={productId:product.id,qty,customer};
      const result=await publicRequest(store.slug,"orders",{...payload,requestId:checkoutRequestId(store.slug,payload)});
      if(!result)return false;
      const parsed=receiptSchema.safeParse(result.receipt);
      if(!parsed.success){notify("Your receipt could not be loaded. Please retry using the same details.","error");return false;}
      const receipt=parsed.data;
      const url=whatsappOrderUrl(receipt);
      rememberReceipt(receipt);finishCheckout(store.slug);setShowOrder(false);
      notify("Order saved. Send the prepared message in WhatsApp to discuss confirmation.","success");
      window.location.assign(url);
      return true;
    }finally{submitting.current=false;}
  }
  async function submitReview(r:Omit<Review,"id"|"date">){if(!store||!product||submitting.current)return;submitting.current=true;const review=await publicRequest(store.slug,"reviews",{productId:product.id,...r});submitting.current=false;if(!review)return;setStore({...store,products:store.products.map(p=>p.id===product.id?{...p,reviews:[review,...(p.reviews||[])]}:p)});setShowReview(false);}

  const info = <div className="product-info"><span className="boutique-kicker">{product.category || store.category}</span><h1>{product.name}</h1><div className="product-price-line"><span>{store.currency}{product.price.toLocaleString("en-IN")}</span><span className="stock-note">{product.inStock ? "Available" : "Sold out"}</span>{reviews.length>0&&<span className="product-rating">★ {avg.toFixed(1)} · {reviews.length} reviews</span>}</div>{product.description&&<p className="product-description">{product.description}</p>}<ProductDetails product={product}/><div className="product-actions"><AsyncButton className="product-order-button" disabled={!product.inStock} onClick={()=>setShowOrder(true)}>{product.inStock?"Order this piece ↗":"Currently sold out"}</AsyncButton><AsyncButton className="product-review-button" onClick={()=>setShowReview(true)}>Write a review</AsyncButton></div></div>;
  const reviewSection=<div className="product-reviews"><h2>Words from our customers</h2>{!reviews.length&&<p>No reviews yet. Share your thoughts after trying this piece.</p>}<div className="product-review-list">{reviews.map(r=><article key={r.id} className="product-review"><header><strong>{r.author}</strong><span aria-label={r.rating+" out of 5 stars"}>{"★".repeat(r.rating)}{"☆".repeat(5-r.rating)}</span></header><p>{r.text}</p><time dateTime={r.date}>{new Date(r.date).toLocaleDateString("en-IN")}</time></article>)}</div></div>;
  return <>
    <ProductTemplate store={store} product={product} gallery={<ProductGallery key={product.id} product={product}/>} info={info} reviews={reviewSection}/>
    {loaded&&createPortal(<div className="mobile-product-order" style={{background:t.surface,color:t.text,borderColor:t.text+"30"}}><AsyncButton disabled={!product.inStock} style={{background:t.accent,color:t.bg}} onClick={()=>setShowOrder(true)}>{product.inStock?`Order · ${store.currency}${product.price.toLocaleString("en-IN")}`:"Sold out"}</AsyncButton></div>,document.body)}
    {showOrder&&<OrderSheet product={product} store={store} theme={t} onClose={()=>setShowOrder(false)} onSubmit={placeOrder}/>}
    {showReview&&<ReviewSheet theme={t} onClose={()=>setShowReview(false)} onSubmit={submitReview}/>}
  </>;
}

function validPhone(value: string) { return /^[+\d\s().-]+$/.test(value.trim()) && value.replace(/\D/g, "").length >= 7 && value.replace(/\D/g, "").length <= 15; }

function OrderSheet({ product, store, theme: t, onClose, onSubmit }: { product: Product; store: Store; theme: any; onClose: () => void; onSubmit: (c: { name: string; phone: string; address: string; notes?: string }, qty: number) => Promise<boolean> }) {
  const [qty, setQty] = useState(1);
  const [placing,setPlacing]=useState(false);
  const placingRef=useRef(false);
  async function submit(){if(placingRef.current)return;placingRef.current=true;setPlacing(true);try{await onSubmit({name,phone,address,notes},qty);}finally{placingRef.current=false;setPlacing(false);}}
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [notes, setNotes] = useState("");
  const valid = Boolean(name.trim() && validPhone(phone) && address.trim() && product.inStock);

  return (
    <ShoppingDialog label="Checkout" onClose={()=>{if(!placingRef.current)onClose();}}>
      <div className="max-h-[92dvh] overflow-y-auto w-full max-w-md rounded-t-[28px] p-6 shadow-glow sm:rounded-[28px]" style={{ background: t.surface, color: t.text }} onClick={(e) => e.stopPropagation()}>
        <div className="mb-4 flex items-start justify-between gap-3">
          <div>
            <div className="text-xs uppercase tracking-wider opacity-60">Checkout</div>
            <div className="font-display text-2xl" style={{ fontFamily: t.fontDisplay }}>{product.name}</div>
          </div>
          <AsyncButton disabled={placing} onClick={onClose} aria-label="Close dialog" className="grid h-11 w-11 shrink-0 place-items-center rounded-full" style={{ background: `${t.text}10` }}>×</AsyncButton>
        </div>

        <fieldset disabled={placing} className="border-0 m-0 p-0 min-w-0"><div className="mb-4 flex items-center justify-between rounded-2xl p-3" style={{ background: `${t.text}08` }}>
          <span className="text-sm">Quantity</span>
          <div className="flex items-center gap-3">
            <AsyncButton aria-label="Decrease quantity" disabled={qty <= 1} onClick={() => setQty(q => Math.max(1, q - 1))} className="grid h-11 w-11 place-items-center rounded-full" style={{ background: `${t.text}10` }}>−</AsyncButton>
            <span className="w-6 text-center font-semibold">{qty}</span>
            <AsyncButton aria-label="Increase quantity" disabled={qty >= 99} onClick={() => setQty(q => Math.min(99, q + 1))} className="grid h-11 w-11 place-items-center rounded-full" style={{ background: `${t.text}10` }}>+</AsyncButton>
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

        </fieldset><div className="mt-4 grid gap-2">
          <AsyncButton disabled={!valid || !validPhone(store.phone)} onClick={submit} className="rounded-full py-3 text-sm font-medium disabled:opacity-50" style={{background:t.accent,color:t.bg}}>Place order</AsyncButton>
          <p className="text-center text-xs opacity-60 leading-relaxed">Your order is saved with the seller, then WhatsApp opens with your details. Tap Send there to continue.</p>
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
          <AsyncButton onClick={onClose} aria-label="Close dialog" className="grid h-11 w-11 shrink-0 place-items-center rounded-full" style={{ background: `${t.text}10` }}>×</AsyncButton>
        </div>
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            {[1,2,3,4,5].map((n) => (
              <AsyncButton key={n} aria-label={`${n} stars`} aria-pressed={rating===n} onClick={() => setRating(n)} className="grid h-11 w-11 place-items-center text-3xl" style={{ color: n <= rating ? t.accent : `${t.text}30` }}>★</AsyncButton>
            ))}
          </div>
          <input className="w-full rounded-2xl border px-4 py-3 outline-none" style={{ background: t.bg, color: t.text, borderColor: `${t.text}20` }} aria-label="Your name" placeholder="Your name" value={author} onChange={(e) => setAuthor(e.target.value)} />
          <textarea className="min-h-24 w-full rounded-2xl border px-4 py-3 outline-none" style={{ background: t.bg, color: t.text, borderColor: `${t.text}20` }} aria-label="Your review" placeholder="What did you love?" value={text} onChange={(e) => setText(e.target.value)} />
          <AsyncButton disabled={!author.trim() || !text.trim()} onClick={() => onSubmit({ author, rating, text })} className="w-full rounded-full py-3 text-sm font-medium disabled:opacity-50" style={{ background: t.accent, color: t.bg }}>Post review</AsyncButton>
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
