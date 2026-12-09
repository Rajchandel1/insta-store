"use client";
<<<<<<< HEAD
import StyledSelect from "@/components/StyledSelect";
import PageLoading from "@/components/PageLoading";
import SafeImage from "@/components/SafeImage";
import Link from "next/link";
import RouteLink from "@/components/RouteLink";
import { useEffect, useState } from "react";
import { loadStore, saveStore, type Order, type OrderStatus, type Store } from "@/lib/store";
=======
import Link from "next/link";
import { useEffect, useState } from "react";
import { loadStore, saveStore, type OrderStatus, type Store } from "@/lib/store";
>>>>>>> origin/main

const STATUSES: OrderStatus[] = ["new", "confirmed", "shipped", "delivered", "cancelled"];

export default function DashboardHome() {
<<<<<<< HEAD
  const [period,setPeriod]=useState("week");
  const [chart,setChart]=useState<"status"|"sales">("status");
=======
>>>>>>> origin/main
  const [store, setStore] = useState<Store | null>(null);
  useEffect(() => {
    setStore(loadStore());
    const fn = () => setStore(loadStore());
    window.addEventListener("lume:store:change", fn);
<<<<<<< HEAD
    window.addEventListener("storage", fn);
    return () => { window.removeEventListener("lume:store:change", fn); window.removeEventListener("storage", fn); };
  }, []);
  if (!store) return <PageLoading/>;

  const now=new Date(); const start=new Date(now); start.setHours(0,0,0,0);
  if(period==="week")start.setDate(start.getDate()-6);
  if(period==="month"){start.setDate(1);}
  if(period==="year"){start.setMonth(0,1);}
  const orders=store.orders.filter(o=>{const date=new Date(o.createdAt);return date>=start && date<=now});
  const totalRevenue=orders.filter(o=>o.status!=="cancelled").reduce((sum,o)=>sum+o.total,0);
  const totalOrders=orders.length;
  const pending=orders.filter(o=>o.status==="new"||o.status==="confirmed").length;
  const delivered=orders.filter(o=>o.status==="delivered").length;
  const counts:Record<string,{id:string;name:string;image:string;price:number;qty:number;revenue:number}>={};
  store.products.forEach(p=>{counts[p.id]={id:p.id,name:p.name,image:p.image,price:p.price,qty:0,revenue:0}});
  orders.filter(o=>o.status!=="cancelled").forEach(o=>{if(!counts[o.productId])counts[o.productId]={id:o.productId,name:o.productName,image:"",price:0,qty:0,revenue:0};counts[o.productId].qty+=o.qty;counts[o.productId].revenue+=o.total});
  const topProducts=Object.values(counts).sort((a,b)=>b.qty-a.qty||a.name.localeCompare(b.name)).slice(0,5);
  const maxQty=Math.max(topProducts[0]?.qty||0,1);
  const colors=["#d97706","#7954b5","#0284c7","#059669","#dc4761"];
  const slices=STATUSES.map((status,i)=>({status,color:colors[i],count:orders.filter(o=>o.status===status).length}));
  let running=0;const stops=slices.filter(x=>x.count).map(x=>{const from=running;running+=x.count/Math.max(totalOrders,1)*100;return `${x.color} ${from}% ${running}%`});
  const pie=stops.length===1?slices.find(x=>x.count)?.color||"#e8e4eb":stops.length?`conic-gradient(${stops.join(",")})`:"#e8e4eb";

  async function setStatus(id: string, status: OrderStatus) {
    if (!store) return;
    const updated = { ...store, orders: store.orders.map((o) => (o.id === id ? { ...o, status } : o)) };
    if (!await saveStore(updated)) return; setStore(loadStore());
=======
    return () => window.removeEventListener("lume:store:change", fn);
  }, []);
  if (!store) return null;

  const totalRevenue = store.orders.filter((o) => o.status !== "cancelled").reduce((s, o) => s + o.total, 0);
  const totalOrders = store.orders.length;
  const pending = store.orders.filter((o) => o.status === "new" || o.status === "confirmed").length;
  const delivered = store.orders.filter((o) => o.status === "delivered").length;

  // Top sellers (image + name + price + sold count)
  const counts: Record<string, { id: string; name: string; image: string; price: number; qty: number; revenue: number }> = {};
  store.orders.forEach((o) => {
    if (!counts[o.productId]) {
      const prod = store.products.find((p) => p.id === o.productId);
      counts[o.productId] = {
        id: o.productId,
        name: o.productName,
        image: prod?.image || "",
        price: prod?.price || 0,
        qty: 0,
        revenue: 0,
      };
    }
    counts[o.productId].qty += o.qty;
    counts[o.productId].revenue += o.total;
  });
  const topProducts = Object.values(counts).sort((a, b) => b.qty - a.qty).slice(0, 5);
  const maxQty = topProducts[0]?.qty || 1;

  // Last 7 days
  const days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(); d.setDate(d.getDate() - (6 - i)); d.setHours(0,0,0,0);
    return d;
  });
  const dayRev = days.map((d) => {
    const next = new Date(d); next.setDate(d.getDate() + 1);
    return store.orders.filter((o) => {
      const od = new Date(o.createdAt);
      return od >= d && od < next && o.status !== "cancelled";
    }).reduce((s, o) => s + o.total, 0);
  });
  const maxRev = Math.max(...dayRev, 1);

  function setStatus(id: string, status: OrderStatus) {
    if (!store) return;
    const updated = { ...store, orders: store.orders.map((o) => (o.id === id ? { ...o, status } : o)) };
    saveStore(updated); setStore(updated);
>>>>>>> origin/main
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <div className="text-sm text-ink/50">Welcome back</div>
<<<<<<< HEAD
          <h1 className="break-words font-display text-3xl sm:text-4xl">{store.name}</h1>
        </div>
        <Link href={`/${store.slug}`} target="_blank" rel="noopener noreferrer" className="btn-outline px-4 py-2 text-sm">View live store</Link>
      </div>

      <label className="flex flex-wrap items-center justify-between gap-2 text-sm font-semibold">Analytics period<StyledSelect className="input max-w-[190px]" value={period} onChange={e=>setPeriod(e.target.value)}><option value="day">Today</option><option value="week">Last 7 days</option><option value="month">This month</option><option value="year">This year</option></StyledSelect></label>
      <div className="grid grid-cols-2 gap-3 sm:gap-4">
        <Stat label="Order value" value={`${store.currency}${totalRevenue.toLocaleString()}`} trend="Non-cancelled orders" tone="royal" />
        <Stat label="Orders" value={totalOrders.toString()} trend={`${pending} pending`} />
        <Stat label="Delivered" value={delivered.toString()} trend="Marked delivered" />
=======
          <h1 className="font-display text-3xl sm:text-4xl">{store.name} ✨</h1>
        </div>
        <Link href={`/${store.slug}`} className="btn-outline px-4 py-2 text-sm">View live store</Link>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat label="Revenue" value={`₹${totalRevenue.toLocaleString()}`} trend="+12% this week" tone="royal" />
        <Stat label="Orders" value={totalOrders.toString()} trend={`${pending} pending`} />
        <Stat label="Delivered" value={delivered.toString()} trend="On time" />
>>>>>>> origin/main
        <Stat label="Products" value={store.products.length.toString()} trend={`${store.categories.length} categories`} />
      </div>

      <div className="grid gap-4 lg:grid-cols-[1.4fr_1fr]">
<<<<<<< HEAD
        <div className="min-w-0 rounded-3xl bg-white p-4 shadow-card sm:p-6">
          <div className="v3-chart-tabs" role="tablist" aria-label="Analytics chart"><button role="tab" aria-selected={chart==="status"} onClick={()=>setChart("status")}>Orders by status</button><button role="tab" aria-selected={chart==="sales"} onClick={()=>setChart("sales")}>Sales chart</button></div>
          {chart==="status"?<div role="tabpanel">          <div className="text-xs uppercase tracking-wider text-ink/50">Orders by status</div><div className="mt-1 font-display text-2xl">{totalOrders} orders</div>
          <div className="mt-5 grid items-center gap-6 sm:grid-cols-2"><div role="img" aria-label={slices.map(x=>`${x.status}: ${x.count}`).join(", ")} className="mx-auto aspect-square w-full max-w-[190px] rounded-full" style={{background:pie}}/><ul className="space-y-2">{slices.map(x=><li key={x.status} className="flex items-center gap-2 text-sm capitalize"><span className="h-3 w-3 rounded-full" style={{background:x.color}}/><span className="flex-1">{x.status}</span><strong>{x.count}</strong></li>)}</ul></div>{!totalOrders&&<p className="mt-3 text-sm text-ink/60">No orders in this period.</p>}</div>:<div role="tabpanel"><SalesChart orders={orders} period={period} start={start} now={now} currency={store.currency}/></div>}
        </div>

        {/* TOP SELLERS — image + name + price + sold count + bar */}
        <div className="min-w-0 rounded-3xl bg-white p-4 shadow-card sm:p-6">
          <div className="text-xs uppercase tracking-wider text-ink/50">Top 5 products · selected period</div>
          <div className="mt-4 space-y-4">
            {topProducts.length === 0 ? (
              <div className="text-sm text-ink/50">No products yet. Add your first product in the catalog.</div>
            ) : topProducts.map((p) => (
              <div key={p.id} className="flex items-center gap-3">
                <SafeImage src={p.image} alt={p.name} className="h-14 w-14 shrink-0 rounded-2xl object-cover" />
                <div className="min-w-0 flex-1">
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="truncate text-sm font-semibold">{p.name}</span>
                    <span className="text-xs text-ink/50">{store.currency}{p.price}</span>
=======
        <div className="rounded-3xl bg-white p-6 shadow-card">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-xs uppercase tracking-wider text-ink/50">Revenue · Last 7 days</div>
              <div className="font-display text-2xl">₹{dayRev.reduce((a, b) => a + b, 0).toLocaleString()}</div>
            </div>
            <span className="chip">+12% vs prev week</span>
          </div>
          <div className="mt-6 flex h-44 items-end gap-3">
            {dayRev.map((v, i) => (
              <div key={i} className="flex flex-1 flex-col items-center gap-2">
                <div className="relative flex w-full flex-1 items-end">
                  <div
                    className="w-full rounded-t-xl bg-gradient-to-t from-royal-500 to-royal-300 transition-all hover:from-royal-700 hover:to-royal-500"
                    style={{ height: `${(v / maxRev) * 100}%`, minHeight: 4 }}
                    title={`₹${v}`}
                  />
                </div>
                <div className="text-[10px] text-ink/50">
                  {days[i].toLocaleDateString(undefined, { weekday: "short" })}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* TOP SELLERS — image + name + price + sold count + bar */}
        <div className="rounded-3xl bg-white p-6 shadow-card">
          <div className="text-xs uppercase tracking-wider text-ink/50">Top selling</div>
          <div className="mt-4 space-y-4">
            {topProducts.length === 0 ? (
              <div className="text-sm text-ink/50">No sales yet. Share your store on Instagram!</div>
            ) : topProducts.map((p) => (
              <div key={p.id} className="flex items-center gap-3">
                <img src={p.image} alt={p.name} className="h-14 w-14 shrink-0 rounded-2xl object-cover" />
                <div className="min-w-0 flex-1">
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="truncate text-sm font-semibold">{p.name}</span>
                    <span className="text-xs text-ink/50">₹{p.price}</span>
>>>>>>> origin/main
                  </div>
                  <div className="mt-1 h-2 overflow-hidden rounded-full bg-ink/5">
                    <div className="h-full rounded-full bg-gradient-to-r from-royal-400 to-royal-700" style={{ width: `${(p.qty / maxQty) * 100}%` }} />
                  </div>
<<<<<<< HEAD
                  <div className="mt-1 text-[11px] text-ink/60">{p.qty} ordered · {store.currency}{p.revenue.toLocaleString()} value</div>
=======
                  <div className="mt-1 text-[11px] text-ink/60">{p.qty} sold · ₹{p.revenue.toLocaleString()} revenue</div>
>>>>>>> origin/main
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* RECENT ORDERS with inline status toggle */}
<<<<<<< HEAD
      <div className="min-w-0 rounded-3xl bg-white p-4 shadow-card sm:p-6">
        <div className="flex items-center justify-between">
          <div className="text-xs uppercase tracking-wider text-ink/50">Recent orders</div>

        </div>
        <div className="mt-4 divide-y divide-ink/5">
          {[...store.orders].sort((a,b)=>+new Date(b.createdAt)-+new Date(a.createdAt)).slice(0, 3).map((o) => {
            const prod = store.products.find((p) => p.id === o.productId);
            return (
              <div key={o.id} className="flex flex-wrap items-center gap-3 py-3">
                <SafeImage src={prod?.image || ""} alt="" className="h-12 w-12 shrink-0 rounded-xl object-cover" />
=======
      <div className="rounded-3xl bg-white p-6 shadow-card">
        <div className="flex items-center justify-between">
          <div className="text-xs uppercase tracking-wider text-ink/50">Recent orders</div>
          <Link href="/dashboard/orders" className="text-xs text-royal-700 hover:underline">See all →</Link>
        </div>
        <div className="mt-4 divide-y divide-ink/5">
          {store.orders.slice(0, 5).map((o) => {
            const prod = store.products.find((p) => p.id === o.productId);
            return (
              <div key={o.id} className="flex flex-wrap items-center gap-3 py-3">
                <img src={prod?.image || ""} alt="" className="h-12 w-12 shrink-0 rounded-xl object-cover" />
>>>>>>> origin/main
                <div className="min-w-0 flex-1">
                  <div className="truncate text-sm font-semibold">{o.productName} <span className="font-normal text-ink/50">× {o.qty}</span></div>
                  <div className="truncate text-xs text-ink/60">
                    {o.customer.name} · {new Date(o.createdAt).toLocaleDateString()} · {o.channel === "whatsapp" ? "💬 WhatsApp" : "📝 Form"}
                  </div>
                </div>
                <div className="text-right">
<<<<<<< HEAD
                  <div className="text-sm font-semibold">{store.currency}{o.total}</div>
                </div>
                <StyledSelect
=======
                  <div className="text-sm font-semibold">₹{o.total}</div>
                </div>
                <select
>>>>>>> origin/main
                  value={o.status}
                  onChange={(e) => setStatus(o.id, e.target.value as OrderStatus)}
                  className={`rounded-full border px-3 py-1 text-xs font-medium capitalize outline-none ${statusClass(o.status)}`}
                >
                  {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
<<<<<<< HEAD
                </StyledSelect>
=======
                </select>
>>>>>>> origin/main
              </div>
            );
          })}
          {store.orders.length === 0 && <div className="py-6 text-center text-sm text-ink/50">No orders yet</div>}
<<<<<<< HEAD
        </div><Link href="/dashboard/orders" className="btn-outline mt-4 w-full py-3 text-sm">See all orders →</Link>
      </div>

      <section><h2 className="mb-3 font-display text-xl">Quick actions</h2><div className="grid gap-3 sm:grid-cols-3">
        <Tip icon="store" title="Preview your shop" body="See how your storefront looks on this device." href={`/${store.slug}`} />
        <Tip icon="products" title="Manage products" body="Add photos, update prices and check stock." href="/dashboard/products" />
        <Tip icon="orders" title="Manage orders" body="Check customer details and update delivery status." href="/dashboard/orders" />
      </div></section>
=======
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Tip emoji="📲" title="Pin your link" body={`Put lumé.shop/${store.slug} in your Instagram bio.`} />
        <Tip emoji="📸" title="Add a story" body="Share your store launch on stories with stickers." />
        <Tip emoji="⭐" title="Ask for reviews" body="A few reviews boost trust 4×. Worth the DM!" />
      </div>
>>>>>>> origin/main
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

function Stat({ label, value, trend, tone }: { label: string; value: string; trend: string; tone?: "royal" }) {
  return (
<<<<<<< HEAD
    <div className={`relative overflow-hidden rounded-2xl p-3 shadow-card sm:p-5 ${tone === "royal" ? "bg-ink text-cream" : "bg-white"}`}>
      {tone === "royal" && <div aria-hidden className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-royal-500/40 blur-3xl" />}
      <div className="relative">
        <div className="text-xs uppercase tracking-wider opacity-60">{label}</div>
        <div className="mt-1 break-words font-display text-xl sm:text-3xl">{value}</div>
=======
    <div className={`relative overflow-hidden rounded-3xl p-5 shadow-card ${tone === "royal" ? "bg-ink text-cream" : "bg-white"}`}>
      {tone === "royal" && <div aria-hidden className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-royal-500/40 blur-3xl" />}
      <div className="relative">
        <div className="text-xs uppercase tracking-wider opacity-60">{label}</div>
        <div className="mt-1 font-display text-3xl">{value}</div>
>>>>>>> origin/main
        <div className="mt-1 text-xs opacity-70">{trend}</div>
      </div>
    </div>
  );
}

<<<<<<< HEAD
function Tip({icon,title,body,href}:{icon:string;title:string;body:string;href:string}){const paths:Record<string,string>={store:"M3 10l2-6h14l2 6M3 10v10h18V10M8 20v-6h8v6M3 10h18",products:"M3 7l9-4 9 4-9 4zM3 7v10l9 4 9-4V7M12 11v10",orders:"M6 3h12v18H6zM9 8h6m-6 4h6m-6 4h4"};return <RouteLink href={href} target={icon==="store"?"_blank":undefined} rel={icon==="store"?"noopener noreferrer":undefined} className="flex min-w-0 items-center gap-3 rounded-2xl bg-white p-4 shadow-card transition hover:bg-royal-50"><span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-royal-50 text-royal-700"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" aria-hidden="true"><path d={paths[icon]}/></svg></span><div className="min-w-0 flex-1"><strong className="block text-sm">{title}</strong><p className="mt-1 text-xs text-ink/60">{body}</p></div><span aria-hidden="true">→</span></RouteLink>}

function SalesChart({orders,period,start,now,currency}:{orders:Order[];period:string;start:Date;now:Date;currency:string}){const buckets:{label:string;value:number}[]=[];const count=period==='day'?8:period==='week'?7:period==='month'?Math.ceil(now.getDate()/7):now.getMonth()+1;for(let i=0;i<count;i++){const d=new Date(start);if(period==='day')d.setHours(i*3);else if(period==='week')d.setDate(d.getDate()+i);else if(period==='month')d.setDate(1+i*7);else d.setMonth(i);buckets.push({label:period==='day'?`${String(i*3).padStart(2,'0')}:00`:period==='month'?`W${i+1}`:d.toLocaleDateString(undefined,period==='week'?{weekday:'short'}:{month:'short'}),value:0})}orders.filter(o=>o.status!=='cancelled').forEach(o=>{const d=new Date(o.createdAt);const i=period==='day'?Math.floor(d.getHours()/3):period==='week'?Math.round((new Date(d.getFullYear(),d.getMonth(),d.getDate()).getTime()-start.getTime())/86400000):period==='month'?Math.floor((d.getDate()-1)/7):d.getMonth();if(buckets[i])buckets[i].value+=o.total});const max=Math.max(1,...buckets.map(b=>b.value));return <div className="mt-5"><p className="text-xs text-ink/60">Order value · excluding cancelled orders</p><h3 className="font-display text-2xl">{currency}{buckets.reduce((a,b)=>a+b.value,0).toLocaleString()}</h3><div className="v3-sales-chart" role="img" aria-label={buckets.map(b=>`${b.label}: ${currency}${b.value}`).join(', ')}>{buckets.map((b,i)=><div key={i} className="v3-sales-column"><div className="v3-sales-track"><div title={`${currency}${b.value}`} style={{height:`${b.value/max*100}%`}}/></div><span>{b.label}</span></div>)}</div><div className="mt-3 text-xs text-ink/60">{buckets.map(b=>`${b.label}: ${currency}${b.value.toLocaleString()}`).join(' · ')}</div></div>}
=======
function Tip({ emoji, title, body }: { emoji: string; title: string; body: string }) {
  return (
    <div className="rounded-3xl bg-white p-5 shadow-card">
      <div className="text-2xl">{emoji}</div>
      <div className="mt-2 font-display text-lg">{title}</div>
      <div className="text-sm text-ink/70">{body}</div>
    </div>
  );
}
>>>>>>> origin/main
