"use client";
<<<<<<< HEAD
import AsyncButton from "@/components/AsyncButton";
import StyledSelect from "@/components/StyledSelect";
import {notify} from "@/lib/feedback";
import Pagination,{pageOf} from "@/components/Pagination";
import PageLoading from "@/components/PageLoading";
import ShoppingDialog from "@/components/ShoppingDialog";
import SafeImage from "@/components/SafeImage";
=======
>>>>>>> origin/main
import { useEffect, useMemo, useState } from "react";
import { loadStore, saveStore, type Order, type OrderStatus, type Store } from "@/lib/store";

const STATUSES: OrderStatus[] = ["new", "confirmed", "shipped", "delivered", "cancelled"];

export default function OrdersPage() {
  const [store, setStore] = useState<Store | null>(null);
  const [filter, setFilter] = useState<"all" | OrderStatus>("all");
<<<<<<< HEAD
  const [page,setPage]=useState(1);
=======
>>>>>>> origin/main
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<Order | null>(null);

  useEffect(() => {
    setStore(loadStore());
    const fn = () => setStore(loadStore());
    window.addEventListener("lume:store:change", fn);
<<<<<<< HEAD
    window.addEventListener("storage", fn);
    return () => { window.removeEventListener("lume:store:change", fn); window.removeEventListener("storage", fn); };
=======
    return () => window.removeEventListener("lume:store:change", fn);
>>>>>>> origin/main
  }, []);

  const filtered = useMemo(() => {
    if (!store) return [];
    return store.orders
      .filter((o) => (filter === "all" ? true : o.status === filter))
      .filter((o) => {
        const q = query.toLowerCase();
        if (!q) return true;
        return o.customer.name.toLowerCase().includes(q) || o.productName.toLowerCase().includes(q);
      })
      .sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt));
  }, [store, filter, query]);

<<<<<<< HEAD
  async function setStatus(id: string, status: OrderStatus) {
    if (!store) return;
    const updated = { ...store, orders: store.orders.map((o) => (o.id === id ? { ...o, status } : o)) };
    if (!await saveStore(updated)) return;
    setStore(loadStore());notify("Order status updated.","success");
=======
  function setStatus(id: string, status: OrderStatus) {
    if (!store) return;
    const updated = { ...store, orders: store.orders.map((o) => (o.id === id ? { ...o, status } : o)) };
    saveStore(updated);
    setStore(updated);
>>>>>>> origin/main
    if (selected?.id === id) setSelected({ ...selected, status });
  }

  function productImage(productId: string) {
    return store?.products.find((p) => p.id === productId)?.image || "";
  }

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
          <h1 className="font-display text-3xl sm:text-4xl">Orders</h1>
        </div>
<<<<<<< HEAD
        <input className="input max-w-xs" placeholder="Search by customer or product…" value={query} onChange={(e) => {setQuery(e.target.value);setPage(1)}} />
      </div>

      <label className="block max-w-xs text-sm font-medium">Order status<StyledSelect className="input mt-2 capitalize" value={filter} onChange={e=>{setFilter(e.target.value as typeof filter);setPage(1)}}>{(["all",...STATUSES] as const).map(s=><option key={s} value={s}>{s} ({s==="all"?store.orders.length:store.orders.filter(o=>o.status===s).length})</option>)}</StyledSelect></label>

      <div className="v3-order-list">
        {!filtered.length?<div className="rounded-3xl bg-white p-8 text-center text-ink/60">No matching orders.</div>:pageOf(filtered,page,5).items.map(o=><article key={o.id} className="v3-order-card" onClick={()=>setSelected(o)}>
          <AsyncButton type="button" className="v3-order-main" onClick={e=>{e.stopPropagation();setSelected(o)}} aria-label={`View order ${o.id}`}><SafeImage src={productImage(o.productId)} alt="" className="h-16 w-16 shrink-0 rounded-2xl object-cover"/><div className="min-w-0"><span className="text-xs text-ink/60">#{o.id.slice(0,6)} · {new Date(o.createdAt).toLocaleDateString()}</span><h2 className="break-words font-semibold">{o.productName}</h2><p className="text-sm text-ink/70">Quantity: {o.qty} · {o.channel==="whatsapp"?"WhatsApp":"Form"}</p></div></AsyncButton>
          <div className="v3-order-customer"><span>Customer</span><strong>{o.customer.name}</strong><span>{o.customer.phone}</span></div>
          <div className="v3-order-bottom"><div><span className="text-xs text-ink/60">Order total</span><strong className="block text-lg">{store.currency}{o.total.toLocaleString()}</strong></div><div onClick={e=>e.stopPropagation()}><StyledSelect aria-label="Update order status" value={o.status} onChange={e=>setStatus(o.id,e.target.value as OrderStatus)} className={`capitalize ${statusClass(o.status)}`}>{STATUSES.map(s=><option value={s} key={s}>{s}</option>)}</StyledSelect></div><AsyncButton type="button" className="btn-outline px-3 py-2 text-sm" onClick={e=>{e.stopPropagation();setSelected(o)}}>View details →</AsyncButton></div>
        </article>)}
      </div>
      <Pagination total={filtered.length} page={page} size={5} onChange={setPage}/>
      {selected && (
        <ShoppingDialog label="Order details" onClose={() => setSelected(null)}>
          <div className="max-h-[92dvh] overflow-y-auto w-full max-w-md rounded-t-[28px] bg-cream p-6 shadow-glow sm:rounded-[28px]" onClick={(e) => e.stopPropagation()}>
            <div className="mb-4 flex items-start gap-3">
              <SafeImage src={productImage(selected.productId)} alt="" className="h-16 w-16 shrink-0 rounded-2xl object-cover" />
              <div className="min-w-0 flex-1">
                <div className="text-xs uppercase tracking-wider text-ink/50">Order #{selected.id.slice(0, 6)}</div>
                <div className="break-words font-display text-2xl">{selected.productName}</div>
              </div>
              <AsyncButton onClick={() => setSelected(null)} aria-label="Close order details" className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-white shadow">×</AsyncButton>
=======
        <input className="input max-w-xs" placeholder="Search by customer or product…" value={query} onChange={(e) => setQuery(e.target.value)} />
      </div>

      <div className="no-scrollbar flex gap-2 overflow-x-auto">
        {(["all", ...STATUSES] as const).map((s) => {
          const count = s === "all" ? store.orders.length : store.orders.filter((o) => o.status === s).length;
          const active = filter === s;
          return (
            <button key={s} onClick={() => setFilter(s)} className={`whitespace-nowrap rounded-full border px-4 py-1.5 text-sm capitalize transition ${active ? "border-ink bg-ink text-cream" : "border-ink/10 bg-white text-ink/70 hover:bg-white/80"}`}>
              {s} · {count}
            </button>
          );
        })}
      </div>

      <div className="overflow-hidden rounded-3xl bg-white shadow-card">
        {filtered.length === 0 ? (
          <div className="py-16 text-center text-ink/50">No orders here yet</div>
        ) : (
          <ul className="divide-y divide-ink/5">
            {filtered.map((o) => (
              <li key={o.id} className="flex items-center gap-3 p-4 transition hover:bg-cream/60 sm:gap-4 sm:p-5">
                <img src={productImage(o.productId)} alt="" className="h-14 w-14 shrink-0 rounded-2xl object-cover" />
                <div className="min-w-0 flex-1">
                  <div className="truncate font-semibold">{o.productName} <span className="font-normal text-ink/50">× {o.qty}</span></div>
                  <div className="truncate text-xs text-ink/60">
                    {o.customer.name} · {o.customer.phone} · {new Date(o.createdAt).toLocaleDateString()}
                  </div>
                  <div className="mt-0.5 text-[11px] text-ink/40">{o.channel === "whatsapp" ? "💬 WhatsApp" : "📝 Form"}</div>
                </div>
                <div className="hidden text-right sm:block">
                  <div className="font-display text-lg">₹{o.total}</div>
                </div>
                <select
                  value={o.status}
                  onChange={(e) => setStatus(o.id, e.target.value as OrderStatus)}
                  className={`rounded-full border px-3 py-1.5 text-xs font-medium capitalize outline-none ${statusClass(o.status)}`}
                >
                  {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
                <button onClick={() => setSelected(o)} className="hidden rounded-full bg-ink/5 px-3 py-1.5 text-xs hover:bg-ink/10 sm:inline">View</button>
              </li>
            ))}
          </ul>
        )}
      </div>

      {selected && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-ink/40 backdrop-blur-sm sm:items-center" onClick={() => setSelected(null)}>
          <div className="w-full max-w-md rounded-t-[28px] bg-cream p-6 shadow-glow sm:rounded-[28px]" onClick={(e) => e.stopPropagation()}>
            <div className="mb-4 flex items-start gap-3">
              <img src={productImage(selected.productId)} alt="" className="h-16 w-16 shrink-0 rounded-2xl object-cover" />
              <div className="min-w-0 flex-1">
                <div className="text-xs uppercase tracking-wider text-ink/50">Order #{selected.id.slice(0, 6)}</div>
                <div className="truncate font-display text-2xl">{selected.productName}</div>
              </div>
              <button onClick={() => setSelected(null)} className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-white shadow">×</button>
>>>>>>> origin/main
            </div>

            <div className="space-y-3 rounded-2xl bg-white p-4 text-sm">
              <Row k="Quantity" v={`${selected.qty}`} />
<<<<<<< HEAD
              <Row k="Total" v={`${store.currency}${selected.total}`} />
=======
              <Row k="Total" v={`₹${selected.total}`} />
>>>>>>> origin/main
              <Row k="Channel" v={selected.channel === "whatsapp" ? "WhatsApp" : "Form"} />
              <Row k="Customer" v={selected.customer.name} />
              <Row k="Phone" v={selected.customer.phone} />
              <Row k="Address" v={selected.customer.address} />
              {selected.customer.notes && <Row k="Notes" v={selected.customer.notes} />}
            </div>

            <div className="mt-4">
              <div className="label mb-2">Update status</div>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {STATUSES.map((s) => (
<<<<<<< HEAD
                  <AsyncButton key={s} onClick={() => setStatus(selected.id, s)} className={`rounded-xl px-3 py-2 text-xs capitalize transition ${selected.status === s ? "bg-ink text-cream" : "bg-white text-ink/70 hover:bg-ink/5"}`}>{s}</AsyncButton>
=======
                  <button key={s} onClick={() => setStatus(selected.id, s)} className={`rounded-xl px-3 py-2 text-xs capitalize transition ${selected.status === s ? "bg-ink text-cream" : "bg-white text-ink/70 hover:bg-ink/5"}`}>{s}</button>
>>>>>>> origin/main
                ))}
              </div>
            </div>

            <a
              href={`https://wa.me/${selected.customer.phone.replace(/\D/g, "")}?text=${encodeURIComponent(`Hi ${selected.customer.name}, about your order of ${selected.productName}…`)}`}
<<<<<<< HEAD
              target="_blank" rel="noopener noreferrer"
=======
              target="_blank"
>>>>>>> origin/main
              className="btn-primary mt-4 w-full py-3"
            >
              Message on WhatsApp
            </a>
          </div>
<<<<<<< HEAD
        </ShoppingDialog>
=======
        </div>
>>>>>>> origin/main
      )}
    </div>
  );
}

function statusClass(s: string) {
  return ({
    new: "border-amber-200 bg-amber-50 text-amber-800",
    confirmed: "border-royal-200 bg-royal-50 text-royal-800",
    shipped: "border-sky-200 bg-sky-50 text-sky-800",
    delivered: "border-emerald-200 bg-emerald-50 text-emerald-800",
    cancelled: "border-rose-200 bg-rose-50 text-rose-800",
  } as Record<string, string>)[s] || "border-ink/10 bg-white text-ink/70";
}

function Row({ k, v }: { k: string; v: string }) {
  return (
    <div className="flex items-start justify-between gap-3">
      <span className="text-ink/50">{k}</span>
<<<<<<< HEAD
      <span className="min-w-0 break-all text-right font-medium">{v}</span>
=======
      <span className="text-right font-medium">{v}</span>
>>>>>>> origin/main
    </div>
  );
}
