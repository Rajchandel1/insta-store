"use client";

import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import AdminLoadingSkeleton from "@/components/AdminLoadingSkeleton";
import AdminSidebar from "@/components/AdminSidebar";
import ConfirmDialog from "@/components/ConfirmDialog";
import DialogCloseButton from "@/components/DialogCloseButton";
import SafeImage from "@/components/SafeImage";
import ShopLogo from "@/components/ShopLogo";
import ShoppingDialog from "@/components/ShoppingDialog";
import { adminApi } from "@/lib/admin-api";
import { notify } from "@/lib/feedback";
import { useAdminDataSync } from "@/lib/useAdminDataSync";

type ShopDetails = {
  id: string;
  name: string;
  slug: string;
  tagline: string;
  category: string;
  phone: string;
  instagram: string | null;
  logo: string | null;
  logoUrl: string | null;
  banner: string | null;
  bannerPosition: string | null;
  theme: string;
  about: string | null;
  currency: string;
  published: boolean;
  suspended: boolean;
  createdAt: string;
  updatedAt: string;
  categories: string[];
  members: { role: string; user: { id: string; name: string | null; email: string | null } }[];
  _count: { products: number; orders: number };
};
type ShopProduct = {
  id: string;
  name: string;
  priceMinor: number;
  image: string;
  images: string[];
  details: unknown;
  description: string | null;
  category: string | null;
  inStock: boolean;
  archived: boolean;
  _count: { reviews: number };
};
type DetailData = {
  shop: ShopDetails;
  products: ShopProduct[];
  sales: { orders: number; units: number; orderValueMinor: number };
  productPage: number;
  productPageCount: number;
};
type ProductForm = {
  id?: string;
  name: string;
  price: string;
  image: string;
  category: string;
  description: string;
  inStock: boolean;
  archived: boolean;
};
type Deletion = { title: string; body: string; label?: string; run: () => Promise<boolean> };
const themes = [
  "coquette", "editorial", "scrapbook", "pop-club", "botanical", "showroom",
  "social", "ivory", "noir", "blossom", "funk", "garden", "midnight",
  "coffee", "balsam", "lavender", "velvet", "kona", "vintage",
];
const money = (minor: number) => new Intl.NumberFormat("en-IN", {
  style: "currency", currency: "INR", maximumFractionDigits: 2,
}).format(minor / 100);

export default function AdminShopDetails({ id }: { id: string }) {
  const router = useRouter();
  const [data, setData] = useState<DetailData | null>(null);
  const [page, setPage] = useState(1);
  const [revision, setRevision] = useState(0);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [imageError, setImageError] = useState("");
  const [draggingImage, setDraggingImage] = useState(false);
  const [editingShop, setEditingShop] = useState(false);
  const [productForm, setProductForm] = useState<ProductForm | null>(null);
  const [deletion, setDeletion] = useState<Deletion | null>(null);
  const [imagePreview, setImagePreview] = useState<{ src: string; alt: string } | null>(null);
  const productImageInput = useRef<HTMLInputElement>(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    void adminApi<DetailData>(`/api/admin?section=shop&id=${encodeURIComponent(id)}&page=${page}`)
      .then((result) => { if (active) setData(result); })
      .catch((error: unknown) => {
        if (active) notify(error instanceof Error ? error.message : "Unable to load shop details", "error");
      })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [id, page, revision]);

  const refresh = useCallback(() => setRevision((value) => value + 1), []);
  useAdminDataSync(refresh);

  async function uploadProductImage(file: File) {
    if (!data) throw new Error("Shop details are not loaded.");
    const form = new FormData();
    form.set("storeId", data.shop.id);
    form.set("file", file);
    const response = await fetch("/api/admin/uploads", { method: "POST", body: form });
    const result: unknown = await response.json();
    if (!response.ok) {
      const message = typeof result === "object" && result !== null && "error" in result
        && typeof result.error === "string" ? result.error : "Image upload failed.";
      throw new Error(message);
    }
    if (typeof result !== "object" || result === null || !("url" in result) || typeof result.url !== "string") {
      throw new Error("Image upload did not return a URL.");
    }
    return result.url;
  }

  async function handleProductImageUpload(file: File) {
    setUploadingImage(true);
    setImageError("");
    try {
      const url = await uploadProductImage(file);
      setProductField("image", url);
    } catch (error) {
      setImageError(error instanceof Error ? error.message : "Image upload failed.");
    } finally {
      setUploadingImage(false);
    }
  }

  async function saveShop(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!data || saving) return;
    const form = new FormData(event.currentTarget);
    setSaving(true);
    try {
      await adminApi("/api/admin", {
        method: "PATCH",
        body: JSON.stringify({
          type: "store",
          id: data.shop.id,
          name: form.get("name"),
          slug: form.get("slug"),
          category: form.get("category"),
          phone: form.get("phone"),
          theme: form.get("theme"),
          about: form.get("about"),
          published: form.get("published") === "on",
        }),
      });
      notify("Shop details saved.", "success");
      setEditingShop(false);
      refresh();
    } catch (error) {
      notify(error instanceof Error ? error.message : "Unable to save shop details", "error");
    } finally {
      setSaving(false);
    }
  }

  async function saveProduct(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!data || !productForm || saving || uploadingImage) return;
    setSaving(true);
    try {
      let image = productForm.image;
      if (image.startsWith("data:")) {
        const blob = await (await fetch(image)).blob();
        if (!blob.type.startsWith("image/")) throw new Error("Choose a supported image file.");
        image = await uploadProductImage(new File([blob], "product-image", { type: blob.type }));
      }
      const payload = {
        type: "product",
        name: productForm.name,
        price: Number(productForm.price),
        image,
        category: productForm.category,
        description: productForm.description,
        inStock: productForm.inStock,
        ...(productForm.id
          ? { id: productForm.id, storeId: data.shop.id, archived: productForm.archived }
          : { storeSlug: data.shop.slug }),
      };
      await adminApi("/api/admin", {
        method: productForm.id ? "PATCH" : "POST",
        body: JSON.stringify(payload),
      });
      notify(productForm.id ? "Product updated." : "Product added.", "success");
      setProductForm(null);
      refresh();
    } catch (error) {
      notify(error instanceof Error ? error.message : "Unable to save product", "error");
    } finally {
      setSaving(false);
    }
  }

  function deleteProduct(product: ShopProduct) {
    if (!data) return;
    setDeletion({
      title: "Delete product?",
      body: `Permanently delete "${product.name}" from ${data.shop.name}?`,
      run: async () => {
        try {
          await adminApi("/api/admin", {
            method: "DELETE",
            body: JSON.stringify({ type: "product", id: product.id, storeId: data.shop.id }),
          });
          notify("Product deleted.", "success");
          if (data.products.length === 1 && page > 1) setPage((value) => Math.max(1, value - 1));
          else refresh();
          return true;
        } catch (error) {
          notify(error instanceof Error ? error.message : "Unable to delete product", "error");
          return false;
        }
      },
    });
  }

  function deleteShop() {
    if (!data) return;
    setDeletion({
      title: "Delete shop permanently?",
      body: `Permanently delete "${data.shop.name}" and all its products, orders, reviews, and memberships? This cannot be undone.`,
      run: async () => {
        try {
          await adminApi("/api/admin", {
            method: "DELETE",
            body: JSON.stringify({ type: "store", id: data.shop.id, confirm: true }),
          });
          notify("Shop deleted.", "success");
          router.push("/admin-ar?section=stores");
          return true;
        } catch (error) {
          notify(error instanceof Error ? error.message : "Unable to delete shop", "error");
          return false;
        }
      },
    });
  }

  function toggleSuspension() {
    if (!data) return;
    const suspended = !data.shop.suspended;
    setDeletion({
      title: suspended ? "Suspend this shop?" : "Reactivate this shop?",
      label: suspended ? "Suspend shop" : "Reactivate shop",
      body: suspended
        ? `Suspend "${data.shop.name}"? Its storefront will become unavailable and its owner will be asked to contact the admin.`
        : `Reactivate "${data.shop.name}" and make its published storefront available again?`,
      run: async () => {
        try {
          await adminApi("/api/admin", {
            method: "PATCH",
            body: JSON.stringify({ type: "suspension", id: data.shop.id, suspended }),
          });
          notify(suspended ? "Shop suspended." : "Shop reactivated.", "success");
          refresh();
          return true;
        } catch (error) {
          notify(error instanceof Error ? error.message : "Unable to update shop suspension", "error");
          return false;
        }
      },
    });
  }

  function setProductField<K extends keyof ProductForm>(key: K, value: ProductForm[K]) {
    setProductForm((current) => current ? { ...current, [key]: value } : current);
  }

  function editProduct(product: ShopProduct) {
    setEditingShop(false);
    setImageError("");
    setProductForm({
      id: product.id,
      name: product.name,
      price: (product.priceMinor / 100).toFixed(2),
      image: product.image,
      category: product.category || "",
      description: product.description || "",
      inStock: product.inStock,
      archived: product.archived,
    });
  }

  if (loading && !data) {
    return <main className="relative min-h-screen bg-cream px-4 py-6 text-ink"><div aria-hidden className="orbs"><span /></div><AdminSidebar activeSection="stores" /><div className="relative z-10 mx-auto max-w-7xl pb-28 lg:ml-64 lg:pb-6"><AdminLoadingSkeleton variant="shop" /></div></main>;
  }
  if (!data) {
    return <main className="min-h-screen bg-cream px-4 py-6 text-ink"><AdminSidebar activeSection="stores" /><div className="mx-auto max-w-7xl pb-28 lg:ml-64 lg:pb-6"><div className="rounded-3xl bg-white/80 p-8"><p>Shop details are unavailable.</p><button className="btn-outline mt-4" onClick={() => router.push("/admin-ar?section=stores")}>Back to shops</button></div></div></main>;
  }

  const { shop } = data;
  return (
    <main className="relative min-h-screen bg-cream text-ink">
      <div aria-hidden className="orbs"><span /></div>
      <AdminSidebar activeSection="stores" />
      <div className="relative z-10 mx-auto max-w-7xl space-y-6 px-4 py-6 pb-28 sm:px-7 lg:ml-64 lg:px-10 lg:pb-6">
        <header className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-white/80 bg-white/75 p-5 shadow-card backdrop-blur">
          <div className="flex min-w-0 items-center gap-3">
            {shop.logoUrl
              ? <button type="button" className="shrink-0 rounded-2xl focus-visible:outline-royal-500" onClick={() => setImagePreview({ src: shop.logoUrl!, alt: `${shop.name} logo` })} aria-label={`Preview ${shop.name} logo`}><ShopLogo logo={shop.logo} logoUrl={shop.logoUrl} name={shop.name} /></button>
              : <ShopLogo logo={shop.logo} logoUrl={null} name={shop.name} />}
            <div className="min-w-0"><p className="truncate font-display text-2xl">Arrlo admin</p><p className="truncate text-xs text-ink/55">Shop details</p></div>
          </div>
          <button className="btn-outline" onClick={() => router.push("/admin-ar?section=stores")}>Back to shops</button>
        </header>

        <section className="rounded-3xl border border-white bg-white/85 p-5 shadow-card sm:p-7">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="min-w-0">
              <p className="text-sm text-ink/55">/{shop.slug} · {shop.category}</p>
              <h1 className="mt-1 break-words font-display text-4xl sm:text-5xl">{shop.name}</h1>
              {shop.tagline && <p className="mt-2 text-ink/65">{shop.tagline}</p>}
            </div>
            <div className="flex flex-wrap gap-2">
              <button className="btn-outline btn-admin-action" onClick={() => { setEditingShop((value) => !value); setProductForm(null); }}>Edit shop</button>
              <button className="btn-outline btn-admin-action" onClick={toggleSuspension}>{shop.suspended ? "Reactivate shop" : "Suspend shop"}</button>
              <button className="btn-outline btn-admin-action" onClick={deleteShop}>Delete shop</button>
            </div>
          </div>
        </section>

        {editingShop && <ShoppingDialog wide label="Edit shop details" onClose={() => setEditingShop(false)}><form onSubmit={saveShop} className="rounded-3xl border border-white bg-white/95 p-5 shadow-card sm:p-7">
          <div className="mb-5 flex items-center justify-between gap-3">
            <h2 className="font-display text-2xl">Edit shop details</h2>
            <DialogCloseButton onClick={() => setEditingShop(false)} label="Cancel shop editing" />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <ShopField label="Shop name" name="name" defaultValue={shop.name} required />
            <ShopField label="Shop URL slug" name="slug" defaultValue={shop.slug} required />
            <ShopField label="Category" name="category" defaultValue={shop.category} required />
            <ShopField label="Contact phone" name="phone" defaultValue={shop.phone} required />
            <label className="grid gap-2"><span className="label">Theme</span><select name="theme" defaultValue={shop.theme} className="input">{themes.map((theme) => <option key={theme}>{theme}</option>)}</select></label>
            <label className="flex items-center gap-3 text-sm sm:pt-8"><input type="checkbox" name="published" defaultChecked={shop.published} /> Published storefront</label>
            <label className="grid gap-2 sm:col-span-2"><span className="label">About</span><textarea name="about" defaultValue={shop.about ?? ""} className="input min-h-24" /></label>
          </div>
          <button className="btn-primary mt-6" type="submit" disabled={saving}>{saving ? "Saving…" : "Save shop"}</button>
        </form></ShoppingDialog>}

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <Metric label="Products" value={shop._count.products} />
          <Metric label="Orders" value={shop._count.orders} />
          <Metric label="Units sold (excl. cancelled)" value={data.sales.units} />
          <Metric label="Order value (excl. cancelled)" value={money(data.sales.orderValueMinor)} />
        </div>

        <section className="grid gap-6 xl:grid-cols-[minmax(0,1.4fr)_minmax(280px,1fr)]">
          <article className="rounded-3xl border border-white bg-white/85 p-5 shadow-card sm:p-7">
            <h2 className="font-display text-2xl">Shop information</h2>
            <dl className="mt-5 grid gap-4 sm:grid-cols-2">
              <Detail label="Status" value={shop.suspended ? "Suspended" : shop.published ? "Published" : "Draft"} />
              <Detail label="Theme" value={shop.theme} />
              <Detail label="Phone" value={shop.phone} />
              <Detail label="Instagram" value={shop.instagram || "—"} />
              <Detail label="Currency" value={shop.currency} />
              <Detail label="Non-cancelled orders" value={data.sales.orders.toLocaleString()} />
              <Detail label="Created" value={new Date(shop.createdAt).toLocaleDateString()} />
              <Detail label="Last updated" value={new Date(shop.updatedAt).toLocaleDateString()} />
              <Detail label="Categories" value={shop.categories.join(", ") || "—"} />
              <Detail label="Banner position" value={shop.bannerPosition || "—"} />
              {shop.about && <div className="sm:col-span-2"><Detail label="About" value={shop.about} /></div>}
            </dl>
          </article>
          <article className="rounded-3xl border border-white bg-white/85 p-5 shadow-card sm:p-7">
            <h2 className="font-display text-2xl">Shop members</h2>
            <ul className="mt-5 space-y-3">
              {shop.members.map((member) => <li key={member.user.id} className="flex items-start justify-between gap-3 border-b border-ink/5 pb-3 last:border-0">
                <div className="min-w-0"><p className="truncate font-medium">{member.user.name || member.user.email || "Shop member"}</p><p className="truncate text-xs text-ink/50">{member.user.email || "No email"}</p></div>
                <span className="chip capitalize">{member.role.toLowerCase()}</span>
              </li>)}
              {!shop.members.length && <li className="text-sm text-ink/55">No members assigned.</li>}
            </ul>
            {(shop.banner || shop.logo || shop.logoUrl) && <div className="mt-6 grid gap-3 sm:grid-cols-2">
              {shop.banner && <div><p className="mb-2 text-xs text-ink/55">Banner</p><button type="button" className="block overflow-hidden rounded-2xl focus-visible:outline-royal-500" onClick={() => setImagePreview({ src: shop.banner!, alt: `${shop.name} banner` })} aria-label={`Preview ${shop.name} banner`}><SafeImage src={shop.banner} alt={`${shop.name} banner`} className="aspect-video w-full object-cover" /></button></div>}
              {(shop.logoUrl || shop.logo) && <div><p className="mb-2 text-xs text-ink/55">Logo</p>{shop.logoUrl
                ? <button type="button" className="block overflow-hidden rounded-2xl focus-visible:outline-royal-500" onClick={() => setImagePreview({ src: shop.logoUrl!, alt: `${shop.name} logo` })} aria-label={`Preview ${shop.name} logo`}><SafeImage src={shop.logoUrl} alt={`${shop.name} logo`} className="h-24 w-24 rounded-2xl object-cover" /></button>
                : <ShopLogo logo={shop.logo} logoUrl={null} name={shop.name} className="h-24 w-24 text-4xl" />}</div>}
            </div>}
          </article>
        </section>

        <section className="rounded-3xl border border-white bg-white/85 p-4 shadow-card sm:p-6">
          {!shop.published || shop.suspended
            ? <p role="status" className="mb-4 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
              {shop.suspended
                ? "This shop is suspended, so its products are hidden from customers."
                : "This shop is a draft, so its products are hidden from customers until you publish it."}
            </p>
            : null}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div><h2 className="font-display text-3xl">Products</h2><p className="mt-1 text-sm text-ink/55">{shop._count.products} total products</p></div>
            <button className="btn-primary btn-admin-action" onClick={() => { setEditingShop(false); setImageError(""); setProductForm({ name: "", price: "", image: "", category: "", description: "", inStock: true, archived: false }); }}>Add product</button>
          </div>

          {data.products.length ? <div className="mt-5">
            <div className="space-y-3 md:hidden">
              {data.products.map((product) => <ProductCard key={product.id} product={product} onEdit={() => editProduct(product)} onDelete={() => deleteProduct(product)} onPreview={() => setImagePreview({ src: product.image, alt: `${product.name} product image` })} />)}
            </div>
            <div className="hidden overflow-x-auto md:block"><table className="w-full min-w-[760px] text-left">
              <thead className="border-y border-ink/5 bg-cream/60"><tr>{["Product", "Price", "Category", "Stock", "Reviews", "Actions"].map((item) => <th key={item} className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-ink/55">{item}</th>)}</tr></thead>
              <tbody>{data.products.map((product) => <tr key={product.id} className="border-b border-ink/5 last:border-0">
                <td className="px-4 py-3"><div className="flex items-center gap-3"><button type="button" className="shrink-0 rounded-xl focus-visible:outline-royal-500" onClick={() => setImagePreview({ src: product.image, alt: `${product.name} product image` })} aria-label={`Preview ${product.name} image`}><SafeImage src={product.image} alt="" className="h-12 w-12 rounded-xl object-cover" /></button><div><strong>{product.name}</strong><p className="text-xs text-ink/50">{product.archived ? "Archived" : "Active"}</p></div></div></td>
                <td className="px-4 py-3">{money(product.priceMinor)}</td><td className="px-4 py-3">{product.category || "—"}</td><td className="px-4 py-3">{product.inStock ? "In stock" : "Out of stock"}</td><td className="px-4 py-3">{product._count.reviews}</td>
                <td className="px-4 py-3"><div className="flex items-center gap-3"><button className="btn-outline btn-admin-action min-w-20 justify-center px-3 py-2" onClick={() => editProduct(product)}>Edit</button><button className="btn-outline btn-admin-action min-w-20 justify-center px-3 py-2" onClick={() => deleteProduct(product)}>Delete</button></div></td>
              </tr>)}</tbody>
            </table></div>
          </div> : <p className="mt-5 rounded-2xl border border-dashed border-ink/15 p-8 text-center text-sm text-ink/55">No products in this shop yet.</p>}

          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-ink/10 pt-4 text-sm text-ink/60">
            <span>Page {data.productPage} of {data.productPageCount}</span>
            <div className="flex items-center gap-2">
              <button className="btn-ghost px-3 py-2" disabled={page <= 1} onClick={() => setPage((value) => value - 1)}>Previous</button>
              <button className="btn-ghost px-3 py-2" disabled={page >= data.productPageCount} onClick={() => setPage((value) => value + 1)}>Next</button>
            </div>
          </div>
        </section>
        <p className="pb-6 text-xs text-ink/45">Order totals show submitted order value, not verified or collected payments.</p>
      </div>
      {productForm && <ShoppingDialog wide label={`${productForm.id ? "Edit" : "Add"} product`} onClose={() => setProductForm(null)}>
        <form onSubmit={saveProduct} className="rounded-3xl border border-white bg-white/95 p-5 shadow-card sm:p-7">
          <div className="mb-4 flex items-center justify-between gap-3"><h2 className="font-display text-2xl">{productForm.id ? "Edit product" : `Add product to ${shop.name}`}</h2><DialogCloseButton onClick={() => setProductForm(null)} label="Cancel product editing" /></div>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="grid gap-2"><span className="label">Product name</span><input className="input" required value={productForm.name} onChange={(event) => setProductField("name", event.target.value)} /></label>
            <label className="grid gap-2"><span className="label">Price (INR)</span><input className="input" type="number" min="0.01" step="0.01" required value={productForm.price} onChange={(event) => setProductField("price", event.target.value)} /></label>
            <div className="grid gap-2 sm:col-span-2">
              <span className="label">Product image</span>
              <input ref={productImageInput} type="file" accept="image/*" className="hidden" disabled={uploadingImage} onChange={(event) => { const file = event.target.files?.[0]; if (file) void handleProductImageUpload(file); event.target.value = ""; }} />
              <button
                type="button"
                disabled={uploadingImage}
                aria-label="Choose or drop a product image"
                className={`flex min-h-32 flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed p-4 text-sm transition ${draggingImage ? "border-royal-500 bg-royal-50" : "border-ink/20 bg-white/70 hover:border-royal-400 hover:bg-royal-50/50"}`}
                onClick={() => productImageInput.current?.click()}
                onDragOver={(event) => { event.preventDefault(); setDraggingImage(true); }}
                onDragLeave={() => setDraggingImage(false)}
                onDrop={(event) => {
                  event.preventDefault();
                  setDraggingImage(false);
                  const file = Array.from(event.dataTransfer.files).find((item) => item.type.startsWith("image/"));
                  if (file) void handleProductImageUpload(file);
                  else setImageError("Drop an image file to upload.");
                }}
              >
                {productForm.image && !productForm.image.startsWith("data:")
                  ? <span className="relative">
                    <SafeImage src={productForm.image} alt="" className="h-16 w-16 rounded-xl object-cover" />
                    <span aria-hidden className="absolute -bottom-1 -right-1 grid h-6 w-6 place-items-center rounded-full bg-royal-600 text-white">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-4 w-4"><path d="M12 5v14M5 12h14" /></svg>
                    </span>
                  </span>
                  : <span aria-hidden className="grid h-10 w-10 place-items-center rounded-full bg-royal-100 text-royal-700">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-5 w-5"><path d="M12 5v14M5 12h14" /></svg>
                  </span>}
                <span>{uploadingImage ? "Uploading image…" : "Drag an image here or click to choose"}</span>
                <span className="text-xs text-ink/50">Images up to 10 MB</span>
              </button>
              {imageError && <span role="alert" className="text-sm text-rose-700">{imageError}</span>}
            </div>
            <label className="grid gap-2"><span className="label">Category</span><input className="input" value={productForm.category} onChange={(event) => setProductField("category", event.target.value)} /></label>
            <label className="grid gap-2 sm:col-span-2"><span className="label">Description</span><textarea className="input min-h-24" value={productForm.description} onChange={(event) => setProductField("description", event.target.value)} /></label>
            <label className="flex items-center gap-3 text-sm"><input type="checkbox" checked={productForm.inStock} onChange={(event) => setProductField("inStock", event.target.checked)} /> In stock</label>
            {productForm.id && <label className="flex items-center gap-3 text-sm"><input type="checkbox" checked={productForm.archived} onChange={(event) => setProductField("archived", event.target.checked)} /> Archived</label>}
          </div>
          <button className="btn-primary mt-5" type="submit" disabled={saving || uploadingImage}>{saving ? "Saving…" : productForm.id ? "Save product" : "Add product"}</button>
        </form>
      </ShoppingDialog>}
      {imagePreview && <ShoppingDialog wide label={`Preview ${imagePreview.alt}`} onClose={() => setImagePreview(null)}>
        <div className="rounded-3xl border border-white bg-white/95 p-4 shadow-card sm:p-6">
          <div className="mb-4 flex items-center justify-between gap-4">
            <h2 className="truncate font-display text-xl">{imagePreview.alt}</h2>
            <DialogCloseButton onClick={() => setImagePreview(null)} label="Close image preview" />
          </div>
          <SafeImage src={imagePreview.src} alt={imagePreview.alt} className="mx-auto max-h-[75vh] w-auto max-w-full rounded-2xl object-contain" />
        </div>
      </ShoppingDialog>}
      {deletion && <ConfirmDialog title={deletion.title} body={deletion.body} label={deletion.label} onClose={() => setDeletion(null)} onConfirm={async () => { if (await deletion.run()) setDeletion(null); }} />}
    </main>
  );
}

function ShopField({ label, name, defaultValue, required = false }: { label: string; name: string; defaultValue: string; required?: boolean }) {
  return <label className="grid gap-2"><span className="label">{label}</span><input className="input" name={name} defaultValue={defaultValue} required={required} /></label>;
}

function Metric({ label, value }: { label: string; value: string | number }) {
  return <article className="rounded-3xl border border-white bg-white/85 p-5 shadow-card"><p className="text-sm text-ink/60">{label}</p><strong className="mt-3 block font-display text-3xl">{value}</strong></article>;
}

function Detail({ label, value }: { label: string; value: string }) {
  return <div><dt className="text-xs text-ink/50">{label}</dt><dd className="mt-1 break-words text-sm">{value}</dd></div>;
}

function ProductCard({ product, onEdit, onDelete, onPreview }: { product: ShopProduct; onEdit: () => void; onDelete: () => void; onPreview: () => void }) {
  return <article className="rounded-2xl border border-ink/10 p-4">
    <div className="flex items-center gap-3">
      <button type="button" className="shrink-0 rounded-xl focus-visible:outline-royal-500" onClick={onPreview} aria-label={`Preview ${product.name} image`}><SafeImage src={product.image} alt="" className="h-14 w-14 rounded-xl object-cover" /></button>
      <div className="min-w-0 flex-1"><h3 className="truncate font-medium">{product.name}</h3><p className="truncate text-xs text-ink/50">{product.category || "Uncategorized"} · {product.inStock ? "In stock" : "Out of stock"}</p></div>
      <strong className="shrink-0 text-sm">{money(product.priceMinor)}</strong>
    </div>
    <div className="mt-4 flex gap-3"><button className="btn-outline btn-admin-action flex-1 justify-center" onClick={onEdit}>Edit</button><button className="btn-outline btn-admin-action flex-1 justify-center" onClick={onDelete}>Delete</button></div>
  </article>;
}
