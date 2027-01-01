"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import AdminLoadingSkeleton from "@/components/AdminLoadingSkeleton";
import AdminSidebar, { type AdminSection } from "@/components/AdminSidebar";
import ConfirmDialog from "@/components/ConfirmDialog";
import DialogCloseButton from "@/components/DialogCloseButton";
import ShopLogo from "@/components/ShopLogo";
import ShoppingDialog from "@/components/ShoppingDialog";
import { adminApi } from "@/lib/admin-api";
import { notify } from "@/lib/feedback";
import { useAdminDataSync } from "@/lib/useAdminDataSync";

type Section = AdminSection;
type SalesPeriod = "day" | "month" | "year";
type Overview = {
  users: number;
  stores: number;
  publishedStores: number;
  products: number;
  activeProducts: number;
  orders: number;
  units: number;
  orderValueMinor: number;
  statuses: { status: string; count: number }[];
  salesChart: { day: string; orders: number; salesMinor: number }[];
  salesYears: number[];
  topStores: { storeId: string; name: string; slug: string; orders: number; units: number; salesMinor: number }[];
  topProducts: { productId: string; productName: string; storeId: string; storeName: string; storeSlug: string; orders: number; units: number; salesMinor: number }[];
  recentStores: {
    id: string; name: string; slug: string; published: boolean; suspended: boolean; createdAt: string;
    logo: string | null; logoUrl: string | null;
    _count: { products: number; orders: number };
  }[];
  recentPage: number;
  recentPageCount: number;
};
type PageResult<T> = { items: T[]; page: number; pageSize: number; total: number; pageCount: number };
type Shop = {
  id: string; name: string; slug: string; category: string; phone: string; theme: string;
  about: string | null; published: boolean; _count: { products: number; orders: number };
  suspended: boolean; logo: string | null; logoUrl: string | null;
};
type Product = {
  id: string; storeId: string; name: string; priceMinor: number; image: string;
  category: string | null; description: string | null; inStock: boolean; archived: boolean;
  store: { name: string; slug: string };
};
type Order = {
  id: string; productName: string; qty: number; totalMinor: number; status: string;
  createdAt: string; customer: Record<string, unknown>; store: { name: string; slug: string };
};
type Deletion = { title: string; body: string; label?: string; run: () => Promise<boolean> };
type EditorForm = {
  type: "store" | "product";
  id?: string;
  storeId?: string;
  [key: string]: string | boolean | undefined;
};

const orderStatuses = ["new", "confirmed", "shipped", "delivered", "cancelled"];
const themes = [
  "coquette", "editorial", "scrapbook", "pop-club", "botanical", "showroom",
  "social", "ivory", "noir", "blossom", "funk", "garden", "midnight",
  "coffee", "balsam", "lavender", "velvet", "kona", "vintage",
];
const money = (minor: number) => new Intl.NumberFormat("en-IN", {
  style: "currency", currency: "INR", maximumFractionDigits: 2,
}).format(minor / 100);
const cellClass = "px-4 py-3 align-top text-sm";
const headClass = "px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-ink/55";

function customerField(customer: Record<string, unknown>, key: string) {
  const value = customer[key];
  return typeof value === "string" ? value : "";
}

export default function AdminDashboard({ initialSection }: { initialSection: Section }) {
  const router = useRouter();
  const [section, setSection] = useState<Section>(initialSection);
  const [overview, setOverview] = useState<Overview | null>(null);
  const [rows, setRows] = useState<PageResult<Shop | Product | Order> | null>(null);
  const [page, setPage] = useState(1);
  const [recentPage, setRecentPage] = useState(1);
  const [salesPeriod, setSalesPeriod] = useState<SalesPeriod>("day");
  const [salesMonth, setSalesMonth] = useState(() => new Date().getUTCMonth() + 1);
  const [salesYear, setSalesYear] = useState(() => new Date().getUTCFullYear());
  const [query, setQuery] = useState("");
  const [shopQuery, setShopQuery] = useState("");
  const [form, setForm] = useState<EditorForm | null>(null);
  const [deletion, setDeletion] = useState<Deletion | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [revision, setRevision] = useState(0);

  useEffect(() => {
    let active = true;
    setLoading(true);
    const load = async () => {
      try {
        if (section === "overview") {
          const result = await adminApi<Overview>(`/api/admin?section=overview&recentPage=${recentPage}&period=${salesPeriod}&month=${salesMonth}&year=${salesYear}`);
          if (active) setOverview(result);
        } else {
          const params = new URLSearchParams({ section, page: String(page), q: query });
          if (section === "products") params.set("shop", shopQuery);
          const result = await adminApi<PageResult<Shop | Product | Order>>(`/api/admin?${params}`);
          if (active) setRows(result);
        }
      } catch (reason) {
        if (active) notify(reason instanceof Error ? reason.message : "Unable to load admin data", "error");
      } finally {
        if (active) setLoading(false);
      }
    };
    void load();
    return () => { active = false; };
  }, [section, page, query, shopQuery, recentPage, salesPeriod, salesMonth, salesYear, revision]);

  const refresh = useCallback(() => setRevision((value) => value + 1), []);
  useAdminDataSync(refresh);

  function startCreate(type: "store" | "product") {
    setForm(type === "store"
      ? { type, name: "", slug: "", category: "", phone: "", theme: "editorial", about: "", published: false, ownerEmail: "" }
      : { type, storeSlug: "", name: "", price: "", image: "", category: "", description: "", inStock: true, archived: false });
  }

  function editProduct(product: Product) {
    setForm({
      type: "product", id: product.id, storeId: product.storeId, storeSlug: product.store.slug,
      name: product.name, price: (product.priceMinor / 100).toFixed(2), image: product.image,
      category: product.category ?? "", description: product.description ?? "",
      inStock: product.inStock, archived: product.archived,
    });
  }

  function setField(key: string, value: string | boolean) {
    setForm((current) => current ? { ...current, [key]: value } : current);
  }

  async function saveForm(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!form || saving) return;
    setSaving(true);
    try {
      const payload = form.type === "store"
        ? {
            type: "store", id: form.id, name: form.name, slug: form.slug, category: form.category,
            phone: form.phone, theme: form.theme, about: form.about, published: form.published,
            ...(!form.id ? { ownerEmail: form.ownerEmail } : {}),
          }
        : {
            type: "product", id: form.id, storeId: form.storeId, storeSlug: form.storeSlug,
            name: form.name, price: Number(form.price), image: form.image, category: form.category,
            description: form.description, inStock: form.inStock, archived: form.archived,
          };
      await adminApi("/api/admin", {
        method: form.id ? "PATCH" : "POST",
        body: JSON.stringify(payload),
      });
      setForm(null);
      notify(form.id ? "Changes saved." : "Record created.", "success");
      refresh();
    } catch (reason) {
      notify(reason instanceof Error ? reason.message : "Unable to save changes", "error");
    } finally {
      setSaving(false);
    }
  }

  function removeProduct(product: Product) {
    setDeletion({
      title: "Delete product?",
      body: `Permanently delete "${product.name}" from ${product.store.name}?`,
      run: () => removeRecord({ type: "product", id: product.id, storeId: product.storeId }, rows?.items.length === 1 && page > 1),
    });
  }

  function removeShop(shop: Shop) {
    setDeletion({
      title: "Delete shop permanently?",
      body: `Permanently delete "${shop.name}" and all its products, orders, reviews, and memberships? This cannot be undone.`,
      run: () => removeRecord({ type: "store", id: shop.id, confirm: true }),
    });
  }

  function toggleShopSuspension(shop: Shop) {
    const suspended = !shop.suspended;
    setDeletion({
      title: suspended ? "Suspend this shop?" : "Reactivate this shop?",
      label: suspended ? "Suspend shop" : "Reactivate shop",
      body: suspended
        ? `Suspend "${shop.name}"? Its storefront will become unavailable and its owner will be asked to contact the admin.`
        : `Reactivate "${shop.name}" and make its published storefront available again?`,
      run: async () => {
        try {
          await adminApi("/api/admin", {
            method: "PATCH",
            body: JSON.stringify({ type: "suspension", id: shop.id, suspended }),
          });
          notify(suspended ? "Shop suspended." : "Shop reactivated.", "success");
          refresh();
          return true;
        } catch (reason) {
          notify(reason instanceof Error ? reason.message : "Unable to update shop suspension", "error");
          return false;
        }
      },
    });
  }

  async function removeRecord(payload: object, previousPage = false): Promise<boolean> {
    try {
      await adminApi("/api/admin", { method: "DELETE", body: JSON.stringify(payload) });
      notify("Record deleted.", "success");
      if (previousPage) setPage((value) => Math.max(1, value - 1));
      else refresh();
      return true;
    } catch (reason) {
      notify(reason instanceof Error ? reason.message : "Unable to delete record", "error");
      return false;
    }
  }

  async function changeOrderStatus(order: Order, nextStatus: string) {
    try {
      await adminApi("/api/admin", {
        method: "PATCH",
        body: JSON.stringify({ type: "order", id: order.id, status: nextStatus }),
      });
      notify("Order status updated.", "success");
      setRows((current) => current && section === "orders"
        ? {
          ...current,
          items: current.items.map((item) => item.id === order.id && "status" in item
            ? { ...item, status: nextStatus }
            : item),
        }
        : current);
    } catch (reason) {
      notify(reason instanceof Error ? reason.message : "Unable to update order", "error");
    }
  }

  function navigateSection(next: Section) {
    setSection(next);
    setPage(1);
    setQuery("");
    setShopQuery("");
    setRows(null);
    setLoading(true);
    setForm(null);
  }

  function changeSalesMonth(month: number) {
    setLoading(true);
    setSalesMonth(month);
  }

  function changeSalesYear(year: number) {
    setLoading(true);
    setSalesYear(year);
  }

  function changeSalesPeriod(period: SalesPeriod) {
    setLoading(true);
    setSalesPeriod(period);
  }

  const selectedRows = rows?.items ?? [];
  const currentPage = rows?.page ?? page;
  const pageCount = rows?.pageCount ?? 1;
  const inputValue = (key: string, fallback = "") => {
    const value = form?.[key];
    return typeof value === "string" ? value : fallback;
  };
  const checkedValue = (key: string, fallback = false) => {
    const value = form?.[key];
    return typeof value === "boolean" ? value : fallback;
  };

  return (
    <main className="relative min-h-screen bg-cream text-ink">
      <div aria-hidden className="orbs"><span /></div>
      <AdminSidebar activeSection={section} onSectionChange={navigateSection} />
      <div className="relative z-10 mx-auto max-w-7xl px-4 py-6 pb-28 sm:px-7 lg:ml-64 lg:px-10 lg:pb-6">
          <header className="mb-6">
            <h1 className="font-display text-4xl sm:text-5xl">Store operations</h1>
            <p className="mt-2 text-ink/65">Manage shops and products, review order activity, and track sales trends.</p>
          </header>

        {section !== "overview" && (
          <div className={`mt-6 grid gap-3 ${section === "products" ? "sm:grid-cols-2" : "sm:grid-cols-[minmax(0,1fr)_auto]"}`}>
            {section === "products" && <label className="min-w-0">
              <span className="sr-only">Search shops</span>
              <input
                className="input bg-white"
                placeholder="Search shops…"
                value={shopQuery}
                onChange={(event) => { setShopQuery(event.target.value); setPage(1); }}
              />
            </label>}
            <label className="min-w-0">
              <span className="sr-only">Search {section}</span>
              <input
                className="input bg-white"
                placeholder={`Search ${section}…`}
                value={query}
                onChange={(event) => { setQuery(event.target.value); setPage(1); }}
              />
            </label>
            {section === "stores" && (
              <button className="btn-primary btn-admin-action" onClick={() => startCreate("store")}>
                Add shop
              </button>
            )}
      </div>
        )}

        {form && (
          <ShoppingDialog wide label={`${form.id ? "Edit" : "Add"} ${form.type === "store" ? "shop" : "product"}`} onClose={() => setForm(null)}>
          <form onSubmit={saveForm} className="rounded-3xl border border-white bg-white/95 p-5 shadow-card sm:p-7">
            <div className="mb-5 flex items-center justify-between gap-4">
              <h2 className="font-display text-2xl">{form.id ? "Edit" : "Add"} {form.type === "store" ? "shop" : "product"}</h2>
              <DialogCloseButton onClick={() => setForm(null)} label="Cancel shop or product editing" />
            </div>
            {form.type === "store" ? (
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Shop name" value={inputValue("name")} onChange={(value) => setField("name", value)} required />
                <Field label="Shop URL slug" value={inputValue("slug")} onChange={(value) => setField("slug", value)} required />
                <Field label="Category" value={inputValue("category")} onChange={(value) => setField("category", value)} required />
                <Field label="Contact phone" value={inputValue("phone")} onChange={(value) => setField("phone", value)} required />
                <label className="grid gap-2"><span className="label">Theme</span><select className="input" value={inputValue("theme", "editorial")} onChange={(event) => setField("theme", event.target.value)}>{themes.map((theme) => <option key={theme}>{theme}</option>)}</select></label>
                {!form.id && <Field label="Owner email (optional; owner must have signed in first)" type="email" value={inputValue("ownerEmail")} onChange={(value) => setField("ownerEmail", value)} />}
                <label className="grid gap-2 sm:col-span-2"><span className="label">About</span><textarea className="input min-h-24" value={inputValue("about")} onChange={(event) => setField("about", event.target.value)} /></label>
                <label className="flex items-center gap-3 text-sm"><input type="checkbox" checked={checkedValue("published")} onChange={(event) => setField("published", event.target.checked)} /> Published storefront</label>
              </div>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Shop slug" value={inputValue("storeSlug")} onChange={(value) => setField("storeSlug", value)} required disabled={!!form.id} />
                <Field label="Product name" value={inputValue("name")} onChange={(value) => setField("name", value)} required />
                <Field label="Price (INR)" type="number" value={inputValue("price")} onChange={(value) => setField("price", value)} required min="0.01" step="0.01" />
                <Field label="Image URL (https:// or approved sample image)" value={inputValue("image")} onChange={(value) => setField("image", value)} />
                <Field label="Category (optional)" value={inputValue("category")} onChange={(value) => setField("category", value)} />
                <label className="grid gap-2 sm:col-span-2"><span className="label">Description</span><textarea className="input min-h-24" value={inputValue("description")} onChange={(event) => setField("description", event.target.value)} /></label>
                <label className="flex items-center gap-3 text-sm"><input type="checkbox" checked={checkedValue("inStock", true)} onChange={(event) => setField("inStock", event.target.checked)} /> In stock</label>
                {form.id && <label className="flex items-center gap-3 text-sm"><input type="checkbox" checked={checkedValue("archived")} onChange={(event) => setField("archived", event.target.checked)} /> Archived</label>}
              </div>
            )}
            <button className="btn-primary mt-6" type="submit" disabled={saving}>{saving ? "Saving…" : "Save changes"}</button>
          </form>
          </ShoppingDialog>
        )}

        {section === "overview" && (
          <OverviewPanel
            data={overview}
            loading={loading}
            period={salesPeriod}
            month={salesMonth}
            year={salesYear}
            onPeriodChange={changeSalesPeriod}
            onMonthChange={changeSalesMonth}
            onYearChange={changeSalesYear}
            onRecentPageChange={setRecentPage}
            onSeeAllShops={() => navigateSection("stores")}
          />
        )}
        {section !== "overview" && (
          <section className="mt-6 rounded-3xl border border-white bg-white/85 p-3 shadow-card sm:p-5">
            {loading ? <AdminLoadingSkeleton variant="table" /> : (
              <>
                {section === "stores" && <StoresTable
                  items={selectedRows as Shop[]}
                  onSelect={(shop) => router.push(`/admin-ar/shops/${shop.id}`)}
                  onDelete={removeShop}
                  onSuspend={toggleShopSuspension}
                />}
                {section === "products" && <ProductsTable items={selectedRows as Product[]} onEdit={editProduct} onDelete={removeProduct} />}
                {section === "orders" && <OrdersTable items={selectedRows as Order[]} onStatusChange={changeOrderStatus} />}
                {!selectedRows.length && <p className="p-5 text-sm text-ink/60 sm:p-8">No {section} found.</p>}
                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-ink/10 px-3 py-3 text-sm text-ink/60 sm:px-4">
                  <span>{rows?.total ?? 0} records</span>
                  <div className="flex items-center gap-2">
                    <button className="btn-ghost px-3 py-2" disabled={currentPage <= 1} onClick={() => setPage(currentPage - 1)}>Previous</button>
                    <span>{currentPage} / {pageCount}</span>
                    <button className="btn-ghost px-3 py-2" disabled={currentPage >= pageCount} onClick={() => setPage(currentPage + 1)}>Next</button>
                  </div>
                </div>
              </>
            )}
          </section>
        )}
        <p className="mb-8 mt-5 text-xs text-ink/45">Order totals show submitted order value, not verified or collected payments.</p>
        </div>
      {deletion && <ConfirmDialog
        title={deletion.title}
        body={deletion.body}
        label={deletion.label}
        onClose={() => setDeletion(null)}
        onConfirm={async () => { if (await deletion.run()) setDeletion(null); }}
      />}
    </main>
  );
}

function Field({
  label, value, onChange, type = "text", required = false, disabled = false, min, step,
}: {
  label: string; value: string; onChange: (value: string) => void; type?: string;
  required?: boolean; disabled?: boolean; min?: string; step?: string;
}) {
  return (
    <label className="grid gap-2">
      <span className="label">{label}</span>
      <input className="input" type={type} value={value} required={required} disabled={disabled}
        min={min} step={step} onChange={(event) => onChange(event.target.value)} />
    </label>
  );
}

function OverviewPanel({
  data, loading, period, month, year, onPeriodChange, onMonthChange, onYearChange, onRecentPageChange, onSeeAllShops,
}: {
  data: Overview | null;
  loading: boolean;
  period: SalesPeriod;
  month: number;
  year: number;
  onPeriodChange: (period: SalesPeriod) => void;
  onMonthChange: (month: number) => void;
  onYearChange: (year: number) => void;
  onRecentPageChange: (page: number) => void;
  onSeeAllShops: () => void;
}) {
  if (loading && !data) return <AdminLoadingSkeleton variant="overview" />;
  if (!data) return null;
  const metrics = [
    ["Users", data.users.toLocaleString()],
    ["Shops", data.stores.toLocaleString()],
    ["Active products", data.activeProducts.toLocaleString()],
    ["Orders", data.orders.toLocaleString()],
    ["Units (excl. cancelled)", data.units.toLocaleString()],
    ["Order value (excl. cancelled)", money(data.orderValueMinor)],
  ];
  const peak = Math.max(1, ...data.salesChart.map((item) => item.salesMinor));
  const selectedPeriodSales = data.salesChart.reduce((total, item) => total + item.salesMinor, 0);
  return (
    <div className="mt-6 space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {metrics.map(([label, value]) => (
          <article key={label} className="rounded-3xl border border-white bg-white/85 p-5 shadow-card">
            <p className="text-sm text-ink/60">{label}</p>
            <strong className="mt-3 block font-display text-3xl">{value}</strong>
          </article>
        ))}
      </div>
      <div>
        <h2 className="font-display text-3xl">Sales activity</h2>
        <p className="mt-1 text-sm text-ink/55">Best-performing shops and products, ranked by order value.</p>
      </div>
      <div className="grid gap-6 xl:grid-cols-2">
        <section className="rounded-3xl border border-white bg-white/85 p-5 shadow-card sm:p-7">
          <h2 className="font-display text-2xl">Top shops</h2>
          <ol className="mt-5 space-y-4">
            {data.topStores.map((shop, index) => (
              <li key={shop.storeId} className="flex items-start gap-3 border-b border-ink/5 pb-4 last:border-0">
                <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-royal-100 text-sm font-semibold text-royal-800">{index + 1}</span>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium">{shop.name}</p>
                  <p className="text-xs text-ink/50">/{shop.slug} · {shop.orders} orders · {shop.units} units</p>
                </div>
                <strong className="shrink-0 text-sm">{money(shop.salesMinor)}</strong>
              </li>
            ))}
            {!data.topStores.length && <li className="text-sm text-ink/55">No shop sales to rank yet.</li>}
          </ol>
        </section>
        <section className="rounded-3xl border border-white bg-white/85 p-5 shadow-card sm:p-7">
          <h2 className="font-display text-2xl">Top 5 products</h2>
         <ol className="mt-5 space-y-4">
            {data.topProducts.map((product, index) => (
              <li key={`${product.storeId}-${product.productId}`} className="flex items-start gap-3 border-b border-ink/5 pb-4 last:border-0">
                <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-royal-100 text-sm font-semibold text-royal-800">{index + 1}</span>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium">{product.productName}</p>
                  <p className="truncate text-xs text-ink/50">{product.storeName} · {product.orders} orders · {product.units} units</p>
                </div>
                <strong className="shrink-0 text-sm">{money(product.salesMinor)}</strong>
              </li>
            ))}
            {!data.topProducts.length && <li className="text-sm text-ink/55">No product sales to rank yet.</li>}
          </ol>
        </section>
      </div>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,2fr)_minmax(280px,1fr)]">
        <section className="min-w-0 rounded-3xl border border-white bg-white/85 p-5 shadow-card sm:p-7">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <h2 className="font-display text-2xl">{period === "year" ? "Monthly sales" : "Daily sales"}</h2>
                </div>
            <div className="flex gap-2">
              <label>
                <span className="sr-only">Sales period</span>
                <select aria-label="Sales period" className="input w-auto min-w-28" value={period} onChange={(event) => {
                  const value = event.target.value;
                  if (value === "day" || value === "month" || value === "year") onPeriodChange(value);
                }}>
                  <option value="day">Day</option>
                  <option value="month">Month</option>
                  <option value="year">Year</option>
                </select>
              </label>
              {period === "month" && <label>
                <span className="sr-only">Sales month</span>
                <select aria-label="Sales month" className="input w-auto min-w-36" value={month} onChange={(event) => onMonthChange(Number(event.target.value))}>
                  {Array.from({ length: 12 }, (_, index) => index + 1).map((value) => (
                    <option key={value} value={value}>{new Date(Date.UTC(2000, value - 1, 1)).toLocaleDateString("en", { month: "long", timeZone: "UTC" })}</option>
                  ))}
                </select>
              </label>}
              {period !== "day" && <label>
                <span className="sr-only">Sales year</span>
                <select aria-label="Sales year" className="input w-auto min-w-24" value={year} onChange={(event) => onYearChange(Number(event.target.value))}>
                  {data.salesYears.map((value) => <option key={value} value={value}>{value}</option>)}
                </select>
              </label>}
            </div>
          </div>
          <div className="mt-2 flex flex-wrap items-baseline justify-between gap-2">
            <p className="text-xs text-ink/45">
              {period === "day" ? "Last 10 days" : period === "month"
                ? `All days in ${new Date(Date.UTC(year, month - 1, 1)).toLocaleDateString("en-IN", { month: "long", year: "numeric", timeZone: "UTC" })}`
                : `All 12 months in ${year}`}
            </p>
            <p className="text-sm text-ink/65">Sales total: <strong className="text-ink">{loading ? "Updating…" : money(selectedPeriodSales)}</strong></p>
          </div>
          <div className="mt-6 min-w-0" aria-live="polite">
            {loading ? (
              <div className="arrlo-skeleton h-72 w-full" role="status" aria-label="Updating sales chart" />
            ) : (
              <div
                className={`flex h-72 w-full min-w-0 items-end px-1 ${period === "month" ? "gap-1" : "gap-3"}`}
                role="list"
                aria-label={`${period === "year" ? "Monthly" : "Daily"} order value`}
              >
                {data.salesChart.map((item) => {
                  const date = new Date(`${item.day}T00:00:00Z`);
                  const label = period === "year"
                    ? date.toLocaleDateString("en-IN", { month: "short", timeZone: "UTC" })
                    : period === "month"
                      ? date.toLocaleDateString("en-IN", { day: "numeric", timeZone: "UTC" })
                      : date.toLocaleDateString("en-IN", { day: "numeric", month: "short", timeZone: "UTC" });
                  return (
                    <div
                      key={item.day}
                      className="group relative flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-2"
                      role="listitem"
                      tabIndex={0}
                      aria-label={`${label}: ${money(item.salesMinor)} from ${item.orders} orders`}
                      title={`${label}: ${money(item.salesMinor)} (${item.orders} orders)`}
                    >
                      {period === "month" && <span className="pointer-events-none absolute left-1/2 top-1 z-10 -translate-x-1/2 whitespace-nowrap rounded-lg bg-ink px-2 py-1 text-[10px] text-white opacity-0 shadow transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
                        {money(item.salesMinor)}
                      </span>}
                      {period !== "month" && <span className="whitespace-nowrap text-[10px] text-ink/65">{money(item.salesMinor)}</span>}
                      <div className="flex h-[190px] w-full items-end justify-center border-b border-ink/10">
                        <span
                          className="w-full max-w-8 rounded-t-lg bg-royal-500 transition-all"
                          style={{ height: `${item.salesMinor ? Math.max(5, item.salesMinor / peak * 175) : 0}px` }}
                        />
                      </div>
                      <span className="whitespace-nowrap text-[10px] text-ink/55">{label}</span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </section>

        <section className="rounded-3xl border border-white bg-white/85 p-5 shadow-card sm:p-7">
          <h2 className="font-display text-2xl">Order status</h2>
          <div className="mt-5">
            {orderStatuses.map((status) => {
              const count = data.statuses.find((item) => item.status === status)?.count ?? 0;
              return <div key={status} className="flex items-center justify-between border-b border-ink/5 py-3 text-sm"><span className="capitalize">{status}</span><strong>{count}</strong></div>;
            })}
          </div>
        </section>
        </div>

      <section className="overflow-hidden rounded-3xl border border-white bg-white/85 shadow-card">
        <div className="flex items-center justify-between gap-3 p-5 sm:px-7">
          <h2 className="font-display text-2xl">Recently added shops</h2>
          <span className="chip">Page {data.recentPage} of {data.recentPageCount}</span>
        </div>
        <div className="overflow-x-auto">
          <div className="space-y-3 p-4 md:hidden">
            {data.recentStores.map((shop) => <article key={shop.id} className="rounded-2xl border border-ink/10 p-4">
              <div className="flex items-start justify-between gap-3"><div className="flex min-w-0 items-center gap-3"><ShopLogo logo={shop.logo} logoUrl={shop.logoUrl} name={shop.name} className="h-10 w-10" /><div className="min-w-0"><h3 className="truncate font-medium">{shop.name}</h3><p className="truncate text-xs text-ink/50">/{shop.slug}</p></div></div><span className={`chip shrink-0 ${shop.suspended ? "text-red-700" : ""}`}>{shop.suspended ? "Suspended" : shop.published ? "Published" : "Draft"}</span></div>
              <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-xs text-ink/60"><span>{shop._count.products} products</span><span>{shop._count.orders} orders</span><span>Added {new Date(shop.createdAt).toLocaleDateString()}</span></div>
            </article>)}
            {!data.recentStores.length && <p className="text-sm text-ink/55">No shops have been added yet.</p>}
          </div>
          <div className="hidden overflow-x-auto md:block"><table className="w-full min-w-[600px] text-left">
            <thead className="border-y border-ink/5 bg-cream/60"><tr><th className={headClass}>Shop</th><th className={headClass}>Status</th><th className={headClass}>Products</th><th className={headClass}>Orders</th></tr></thead>
            <tbody>{data.recentStores.map((shop) => <tr key={shop.id} className="border-b border-ink/5 last:border-0"><td className={cellClass}><div className="flex items-center gap-3"><ShopLogo logo={shop.logo} logoUrl={shop.logoUrl} name={shop.name} className="h-9 w-9" /><div><strong>{shop.name}</strong><p className="text-xs text-ink/50">/{shop.slug}</p></div></div></td><td className={cellClass}>{shop.suspended ? "Suspended" : shop.published ? "Published" : "Draft"}</td><td className={cellClass}>{shop._count.products}</td><td className={cellClass}>{shop._count.orders}</td></tr>)}</tbody>
          </table>
          </div>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-ink/5 p-4">
          <div className="flex items-center gap-2 text-sm text-ink/55">
            <button className="btn-ghost px-3 py-2" disabled={data.recentPage <= 1} onClick={() => onRecentPageChange(data.recentPage - 1)}>Previous</button>
            <span>{data.stores.toLocaleString()} shops</span>
            <button className="btn-ghost px-3 py-2" disabled={data.recentPage >= data.recentPageCount} onClick={() => onRecentPageChange(data.recentPage + 1)}>Next</button>
          </div>
          <button className="btn-outline" onClick={onSeeAllShops}>See all shops</button>
        </div>
      </section>
    </div>
  );
}

function StoresTable({ items, onSelect, onDelete, onSuspend }: {
  items: Shop[];
  onSelect: (shop: Shop) => void;
  onDelete: (shop: Shop) => void;
  onSuspend: (shop: Shop) => void;
}) {
  return <>
    <div className="space-y-3 md:hidden">
      {items.map((shop) => <article key={shop.id} className="rounded-2xl border border-ink/10 p-4">
        <div className="flex items-start justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3"><ShopLogo logo={shop.logo} logoUrl={shop.logoUrl} name={shop.name} className="h-10 w-10" /><div className="min-w-0"><h3 className="truncate font-medium">{shop.name}</h3><p className="truncate text-xs text-ink/50">/{shop.slug} · {shop.category}</p></div></div>
          <span className={`chip shrink-0 ${shop.suspended ? "text-red-700" : ""}`}>{shop.suspended ? "Suspended" : shop.published ? "Published" : "Draft"}</span>
        </div>
        <div className="mt-4 grid grid-cols-3 gap-2 text-xs text-ink/60">
          <span>Theme <strong className="block capitalize text-ink">{shop.theme}</strong></span>
          <span>Products <strong className="block text-ink">{shop._count.products}</strong></span>
          <span>Orders <strong className="block text-ink">{shop._count.orders}</strong></span>
        </div>
        <button className="btn-outline btn-admin-action mt-4 w-full" onClick={() => onSelect(shop)}>Select</button>
        <div className="mt-3 grid grid-cols-2 gap-3">
          <button className="btn-outline btn-admin-action justify-center px-3 py-2" onClick={() => onSuspend(shop)}>{shop.suspended ? "Reactivate" : "Suspend"}</button>
          <button className="btn-outline btn-admin-action justify-center px-3 py-2" onClick={() => onDelete(shop)}>Delete</button>
        </div>
      </article>)}
    </div>
    <div className="hidden overflow-x-auto md:block"><table className="w-full min-w-[1040px] table-fixed text-left">
      <colgroup><col className="w-[18%]" /><col className="w-[13%]" /><col className="w-[12%]" /><col className="w-[8%]" /><col className="w-[8%]" /><col className="w-[10%]" /><col className="w-[31%]" /></colgroup>
      <thead className="border-b border-ink/5 bg-cream/60"><tr>{["Shop", "Category", "Theme", "Products", "Orders", "Status", "Actions"].map((item) => <th className={`${headClass} ${item === "Actions" ? "text-center" : ""}`} key={item}>{item}</th>)}</tr></thead>
      <tbody>{items.map((shop) => <tr key={shop.id} className="border-b border-ink/5 last:border-0">
        <td className={cellClass}><div className="flex items-center gap-3"><ShopLogo logo={shop.logo} logoUrl={shop.logoUrl} name={shop.name} className="h-9 w-9" /><div className="min-w-0"><strong>{shop.name}</strong><p className="text-xs text-ink/50">/{shop.slug}</p></div></div></td>
        <td className={cellClass}>{shop.category}</td><td className={`${cellClass} capitalize`}>{shop.theme}</td>
        <td className={cellClass}>{shop._count.products}</td><td className={cellClass}>{shop._count.orders}</td>
        <td className={cellClass}>{shop.suspended ? "Suspended" : shop.published ? "Published" : "Draft"}</td>
        <td className={cellClass}><div className="flex items-center justify-center gap-2">
          <button className="btn-outline btn-admin-action min-w-20 justify-center px-3 py-2" onClick={() => onSelect(shop)}>Select</button>
          <button className="btn-outline btn-admin-action min-w-24 justify-center px-3 py-2" onClick={() => onSuspend(shop)}>{shop.suspended ? "Reactivate" : "Suspend"}</button>
          <button className="btn-outline btn-admin-action min-w-20 justify-center px-3 py-2" onClick={() => onDelete(shop)}>Delete</button>
        </div></td>
      </tr>)}</tbody>
    </table></div>
  </>;
}

function ProductsTable({ items, onEdit, onDelete }: { items: Product[]; onEdit: (product: Product) => void; onDelete: (product: Product) => void }) {
  return <>
    <div className="space-y-3 md:hidden">
      {items.map((product) => <article key={`${product.storeId}-${product.id}`} className="rounded-2xl border border-ink/10 p-4">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0"><h3 className="truncate font-medium">{product.name}</h3><p className="truncate text-xs text-ink/50">{product.store.name} · {product.category || "Uncategorized"}</p></div>
          <strong className="shrink-0 text-sm">{money(product.priceMinor)}</strong>
        </div>
        <div className="mt-3 flex flex-wrap gap-2 text-xs"><span className="chip">{product.inStock ? "In stock" : "Out of stock"}</span><span className="chip">{product.archived ? "Archived" : "Active"}</span></div>
        <div className="mt-4 flex gap-3"><button className="btn-outline btn-admin-action flex-1 justify-center" onClick={() => onEdit(product)}>Edit</button><button className="btn-outline btn-admin-action flex-1 justify-center" onClick={() => onDelete(product)}>Delete</button></div>
      </article>)}
    </div>
    <div className="hidden overflow-x-auto md:block"><table className="w-full min-w-[850px] table-fixed text-left">
      <colgroup><col className="w-[20%]" /><col className="w-[11%]" /><col className="w-[13%]" /><col className="w-[13%]" /><col className="w-[14%]" /><col className="w-[29%]" /></colgroup>
      <thead className="border-b border-ink/5 bg-cream/60"><tr>{["Product", "Shop", "Price", "Stock", "Status", "Actions"].map((item) => <th className={headClass} key={item}>{item}</th>)}</tr></thead>
      <tbody>{items.map((product) => <tr key={`${product.storeId}-${product.id}`} className="border-b border-ink/5 last:border-0">
        <td className={cellClass}><strong>{product.name}</strong><p className="text-xs text-ink/50">{product.category || "Uncategorized"}</p></td>
        <td className={cellClass}>{product.store.name}<p className="text-xs text-ink/50">/{product.store.slug}</p></td>
        <td className={cellClass}>{money(product.priceMinor)}</td><td className={cellClass}>{product.inStock ? "In stock" : "Out of stock"}</td>
        <td className={cellClass}>{product.archived ? "Archived" : "Active"}</td>
        <td className={cellClass}><div className="flex items-center gap-3"><button className="btn-outline btn-admin-action min-w-20 justify-center px-3 py-2" onClick={() => onEdit(product)}>Edit</button><button className="btn-outline btn-admin-action min-w-20 justify-center px-3 py-2" onClick={() => onDelete(product)}>Delete</button></div></td>
      </tr>)}</tbody>
    </table></div>
  </>;
}

function OrdersTable({ items, onStatusChange }: { items: Order[]; onStatusChange: (order: Order, status: string) => void }) {
  return <>
    <div className="space-y-3 md:hidden">
      {items.map((order) => <article key={order.id} className="rounded-2xl border border-ink/10 p-4">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0"><h3 className="truncate font-medium">{order.productName}</h3><p className="truncate text-xs text-ink/50">{order.store.name}</p></div>
          <strong className="shrink-0 text-sm">{money(order.totalMinor)}</strong>
        </div>
        <dl className="mt-4 grid grid-cols-2 gap-3 text-xs">
          <div><dt className="text-ink/50">Phone</dt><dd className="mt-1">{customerField(order.customer, "phone") || "—"}</dd></div>
          <div><dt className="text-ink/50">Quantity</dt><dd className="mt-1">{order.qty}</dd></div>
          <div><dt className="text-ink/50">Date</dt><dd className="mt-1">{new Date(order.createdAt).toLocaleDateString()}</dd></div>
          <div><dt className="text-ink/50">Status</dt><dd className="mt-1 capitalize">{order.status}</dd></div>
        </dl>
        <label className="mt-3 grid gap-1 text-xs text-ink/55">Update status
          <select className="input capitalize" value={order.status} onChange={(event) => onStatusChange(order, event.target.value)}>{orderStatuses.map((status) => <option key={status} value={status}>{status}</option>)}</select>
        </label>
      </article>)}
    </div>
    <div className="hidden overflow-x-auto md:block"><table className="w-full min-w-[900px] text-left">
      <thead className="border-b border-ink/5 bg-cream/60"><tr>{["Order", "Shop", "Phone", "Qty", "Value", "Status", "Date"].map((item) => <th className={headClass} key={item}>{item}</th>)}</tr></thead>
      <tbody>{items.map((order) => <tr key={order.id} className="border-b border-ink/5 last:border-0">
        <td className={cellClass}><strong>{order.productName}</strong></td>
        <td className={cellClass}>{order.store.name}</td>
        <td className={cellClass}>{customerField(order.customer, "phone") || "—"}</td>
        <td className={cellClass}>{order.qty}</td><td className={cellClass}>{money(order.totalMinor)}</td>
        <td className={cellClass}><select className="rounded-xl border border-ink/10 bg-white px-2 py-2 capitalize" value={order.status} onChange={(event) => onStatusChange(order, event.target.value)}>{orderStatuses.map((status) => <option key={status} value={status}>{status}</option>)}</select></td>
        <td className={cellClass}>{new Date(order.createdAt).toLocaleDateString()}</td>
      </tr>)}</tbody>
    </table></div>
  </>;
}
