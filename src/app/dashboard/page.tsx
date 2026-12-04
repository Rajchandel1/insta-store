"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { loadStore, saveStore, type OrderStatus, type Store } from "@/lib/store";

const STATUSES: OrderStatus[] = ["new", "confirmed", "shipped", "delivered", "cancelled"];

export default function DashboardHome() {
  const [store, setStore] = useState<Store | null>(null);
  useEffect(() => {
    setStore(loadStore());
    const fn = () => setStore(loadStore());
    window.addEventListener("lume:store:change", fn);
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
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <div className="text-sm text-ink/50">Welcome back</div>
          <h1 className="font-display text-3xl sm:text-4xl">{store.name} ✨</h1>
        </div>
        <Link href={`/${store.slug}`} className="btn-outline px-4 py-2 text-sm">View live store</Link>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat label="Revenue" value={`₹${totalRevenue.toLocaleString()}`} trend="+12% this week" tone="royal" />
        <Stat label="Orders" value={totalOrders.toString()} trend={`${pending} pending`} />
        <Stat label="Delivered" value={delivered.toString()} trend="On time" />
        <Stat label="Products" value={store.products.length.toString()} trend={`${store.categories.length} categories`} />
      </div>

      <div className="grid gap-4 lg:grid-cols-[1.4fr_1fr]">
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
                  </div>
                  <div className="mt-1 h-2 overflow-hidden rounded-full bg-ink/5">
                    <div className="h-full rounded-full bg-gradient-to-r from-royal-400 to-royal-700" style={{ width: `${(p.qty / maxQty) * 100}%` }} />
                  </div>
                  <div className="mt-1 text-[11px] text-ink/60">{p.qty} sold · ₹{p.revenue.toLocaleString()} revenue</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* RECENT ORDERS with inline status toggle */}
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
                <div className="min-w-0 flex-1">
                  <div className="truncate text-sm font-semibold">{o.productName} <span className="font-normal text-ink/50">× {o.qty}</span></div>
                  <div className="truncate text-xs text-ink/60">
                    {o.customer.name} · {new Date(o.createdAt).toLocaleDateString()} · {o.channel === "whatsapp" ? "💬 WhatsApp" : "📝 Form"}
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-sm font-semibold">₹{o.total}</div>
                </div>
                <select
                  value={o.status}
                  onChange={(e) => setStatus(o.id, e.target.value as OrderStatus)}
                  className={`rounded-full border px-3 py-1 text-xs font-medium capitalize outline-none ${statusClass(o.status)}`}
                >
                  {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
            );
          })}
          {store.orders.length === 0 && <div className="py-6 text-center text-sm text-ink/50">No orders yet</div>}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Tip emoji="📲" title="Pin your link" body={`Put lumé.shop/${store.slug} in your Instagram bio.`} />
        <Tip emoji="📸" title="Add a story" body="Share your store launch on stories with stickers." />
        <Tip emoji="⭐" title="Ask for reviews" body="A few reviews boost trust 4×. Worth the DM!" />
      </div>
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
    <div className={`relative overflow-hidden rounded-3xl p-5 shadow-card ${tone === "royal" ? "bg-ink text-cream" : "bg-white"}`}>
      {tone === "royal" && <div aria-hidden className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-royal-500/40 blur-3xl" />}
      <div className="relative">
        <div className="text-xs uppercase tracking-wider opacity-60">{label}</div>
        <div className="mt-1 font-display text-3xl">{value}</div>
        <div className="mt-1 text-xs opacity-70">{trend}</div>
      </div>
    </div>
  );
}

function Tip({ emoji, title, body }: { emoji: string; title: string; body: string }) {
  return (
    <div className="rounded-3xl bg-white p-5 shadow-card">
      <div className="text-2xl">{emoji}</div>
      <div className="mt-2 font-display text-lg">{title}</div>
      <div className="text-sm text-ink/70">{body}</div>
    </div>
  );
}
