"use client";
<<<<<<< HEAD
import {notify} from "./feedback";
import {instagramLink} from "./instagram";

// ───────────────────────────────────────────────────────────────────────────────
// Client snapshot of the authenticated seller's database store.
=======

// ───────────────────────────────────────────────────────────────────────────────
// Lumé local mock data store. Persists to localStorage so all screens share state.
// In production this becomes your DB layer (Postgres/Supabase/etc.)
>>>>>>> origin/main
// ───────────────────────────────────────────────────────────────────────────────



export type Theme =
  | "coquette" | "editorial" | "scrapbook" | "pop-club" | "botanical" | "showroom" | "social"
  | "ivory"
  | "noir"
  | "blossom"
  | "funk"
  | "garden"
  | "midnight"
  // ─ new aesthetic themes ─
  | "coffee"    // chocolate × cream
  | "balsam"    // sage × chablis
  | "lavender"  // lavender × porcelain
  | "velvet"    // velvet charcoal × almond suede
  | "kona"      // kona × linen
  | "vintage";  // cream × burgundy with script

export type Product = {
  details?: ProductDetail[];
  images?: string[];
  id: string;
  name: string;
  price: number;
  image: string;
  description?: string;
  category?: string;
  inStock: boolean;
  reviews?: Review[];
};

export type ProductDetail = { id: string; label: string; value: string; style: "tile" | "badge" | "row" };

export type Review = {
  id: string;
  author: string;
  rating: number;
  text: string;
  date: string;
};

export type OrderStatus = "new" | "confirmed" | "shipped" | "delivered" | "cancelled";

export type Order = {
  id: string;
  productId: string;
  productName: string;
  qty: number;
  total: number;
  customer: { name: string; phone: string; address: string; notes?: string };
  status: OrderStatus;
  createdAt: string;
  channel: "whatsapp" | "form";
};

export type Store = {
<<<<<<< HEAD
  revision?: number;
  published?: boolean;
=======
>>>>>>> origin/main
  slug: string;
  name: string;
  tagline: string;
  category: string;
  phone: string;
  instagram?: string;
  logo?: string;     // emoji
  logoUrl?: string;  // uploaded image data URL or remote URL
  banner?: string;
  bannerPosition?: "center" | "top" | "bottom";
  theme: Theme;
  about?: string;
  currency: string;
  products: Product[];
  categories: string[];
  orders: Order[];
  decorations?: string[]; // Legacy data retained for compatibility; decorations are no longer rendered.
  createdAt: string;
};

<<<<<<< HEAD

=======
const KEY = "lume:store:v1";
>>>>>>> origin/main

const seedProducts = (cat: string): Product[] => {
  const presets: Record<string, Product[]> = {
    Candles: [
      { id: p(), name: "Vanilla Dream Candle", price: 499, image: "https://images.unsplash.com/photo-1602874801006-94e9b8e7b1d2?w=900&q=80", description: "Hand-poured soy wax with warm vanilla notes.", category: "Bestsellers", inStock: true },
      { id: p(), name: "Rose Garden Jar", price: 649, image: "https://images.unsplash.com/photo-1603006905003-be475563bc59?w=900&q=80", description: "Delicate rose petals, 40hr burn.", category: "Floral", inStock: true },
      { id: p(), name: "Midnight Oud", price: 899, image: "https://images.unsplash.com/photo-1606293459339-eaae3df40555?w=900&q=80", description: "Smoky oud & amber for the evening.", category: "Premium", inStock: true },
    ],
    Flowers: [
      { id: p(), name: "Blush Bouquet", price: 799, image: "https://images.unsplash.com/photo-1561181286-d3fee7d55364?w=900&q=80", description: "Fresh roses & eucalyptus.", category: "Bouquets", inStock: true },
      { id: p(), name: "Sunshine Mix", price: 649, image: "https://images.unsplash.com/photo-1487530811176-3780de880c2d?w=900&q=80", description: "Sunflowers & daisies.", category: "Bouquets", inStock: true },
      { id: p(), name: "Dried Pampas Bundle", price: 549, image: "https://images.unsplash.com/photo-1599733589046-9a7e90a8e7f0?w=900&q=80", description: "Long-lasting dried arrangement.", category: "Dried", inStock: true },
    ],
    Gifts: [
      { id: p(), name: "Cozy Gift Hamper", price: 1299, image: "https://images.unsplash.com/photo-1549465220-1a8b9238cd48?w=900&q=80", description: "Candle + journal + tea.", category: "Hampers", inStock: true },
      { id: p(), name: "Birthday Surprise Box", price: 999, image: "https://images.unsplash.com/photo-1513885535751-8b9238bd345a?w=900&q=80", description: "Personalised for the day.", category: "Hampers", inStock: true },
    ],
    Crafts: [
      { id: p(), name: "Macrame Wall Hanging", price: 899, image: "https://images.unsplash.com/photo-1615529182904-14819c35db37?w=900&q=80", description: "Hand-knotted cotton.", category: "Wall Decor", inStock: true },
      { id: p(), name: "Ceramic Mug", price: 449, image: "https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?w=900&q=80", description: "Wheel-thrown stoneware.", category: "Kitchen", inStock: true },
    ],
    Other: [
      { id: p(), name: "Signature Product", price: 599, image: "https://images.unsplash.com/photo-1556228720-195a672e8a03?w=900&q=80", description: "A lovely item from our shop.", category: "Featured", inStock: true },
    ],
  };
  return presets[cat] ?? presets.Other;
};

function p() { return Math.random().toString(36).slice(2, 9); }

export function emptyStore(): Store {
  return {
    slug: "",
    name: "",
    tagline: "",
    category: "Candles",
    phone: "",
    instagram: "",
    logo: "✨",
    theme: "coquette",
    about: "",
    currency: "₹",
    products: [],
    categories: ["Bestsellers"],
    orders: [],
    createdAt: new Date().toISOString(),
  };
}

<<<<<<< HEAD
let current: Store|null=null;
let writing=false;
let generation=0;
export function loadStore(){return current;}
export function isStoreSaving(){return writing;}
export function subscribeStoreSaving(listener:()=>void){window.addEventListener("lume:store:saving",listener);return()=>window.removeEventListener("lume:store:saving",listener);}
function savingChanged(){if(typeof window!=="undefined")window.dispatchEvent(new CustomEvent("lume:store:saving"));}
export function hydrateStore(s:Store|null){current=s; generation++; if(typeof window!=="undefined")window.dispatchEvent(new CustomEvent("lume:store:change"));}
export async function refreshStore(){if(writing)return;const g=generation;try{const r=await fetch("/api/store",{cache:"no-store"});if(r.ok&&!writing){const next=await r.json() as Store|null;if(!writing&&g===generation&&next?.revision!==current?.revision)hydrateStore(next);}}catch{}}
export async function saveStore(s:Store){
 if(writing){notify("A save is already in progress.","info");return false;}
 const instagram=instagramLink(s.instagram);
 if(s.instagram?.trim()&&!instagram){notify("Enter a full Instagram link, such as https://www.instagram.com/yourshop/.","error");return false;}
 const previous=current;
 writing=true;savingChanged();
 hydrateStore({...s,instagram});
 const optimisticGeneration=generation;
 try{
  const r=await fetch("/api/store",{method:"PUT",credentials:"same-origin",headers:{"Content-Type":"application/json"},body:JSON.stringify({...s,instagram})});
  const data=await r.json();
  if(!r.ok)throw new Error(data.error||"Save failed. Your changes were not saved.");
  if(generation===optimisticGeneration)hydrateStore(data);
  return true;
 }catch(error){
  if(generation===optimisticGeneration)hydrateStore(previous);
  notify(error instanceof Error?error.message:"Unable to save. Check your connection.","error");
  return false;
 }finally{writing=false;savingChanged();}
}
export async function clearStore(){if(writing)return false;writing=true;savingChanged();try{const r=await fetch("/api/store",{method:"DELETE"});if(!r.ok)throw Error();return true;}catch{notify("Unable to unpublish store","error");return false;}finally{writing=false;savingChanged();await refreshStore();}}
export async function publicRequest(slug:string,action:string,data:unknown){try{const r=await fetch(`/api/public/${encodeURIComponent(slug)}/${action}`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(data)});const result=await r.json();if(!r.ok){notify(result.error||"Request failed","error");return null;}return result;}catch{notify("Connection failed","error");return null;}}
=======
export function loadStore(): Store | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    return JSON.parse(raw) as Store;
  } catch { return null; }
}

export function saveStore(s: Store) {
  if (typeof window === "undefined") return;
  localStorage.setItem(KEY, JSON.stringify(s));
  window.dispatchEvent(new CustomEvent("lume:store:change"));
}

export function clearStore() {
  if (typeof window === "undefined") return;
  localStorage.removeItem(KEY);
  window.dispatchEvent(new CustomEvent("lume:store:change"));
}

>>>>>>> origin/main
export function seedDummyProducts(category: string) {
  return seedProducts(category);
}

export function slugify(input: string) {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
<<<<<<< HEAD
    .slice(0, 32)
    .replace(/^-+|-+$/g, "");
=======
    .slice(0, 32);
>>>>>>> origin/main
}

export function seedDemoOrders(store: Store): Order[] {
  if (!store.products.length) return [];
  const now = Date.now();
  const demos: Partial<Order>[] = [
    { qty: 1, status: "new", channel: "whatsapp", customer: { name: "Aanya R.", phone: "+91 98xxx 12345", address: "Bandra, Mumbai" } },
    { qty: 2, status: "confirmed", channel: "form", customer: { name: "Kabir M.", phone: "+91 99xxx 23456", address: "Indiranagar, Bangalore" } },
    { qty: 1, status: "shipped", channel: "whatsapp", customer: { name: "Ira P.", phone: "+91 97xxx 34567", address: "Hauz Khas, Delhi" } },
    { qty: 3, status: "delivered", channel: "form", customer: { name: "Rhea S.", phone: "+91 96xxx 45678", address: "Koramangala, Bangalore" } },
    { qty: 1, status: "delivered", channel: "whatsapp", customer: { name: "Vivaan T.", phone: "+91 95xxx 56789", address: "Powai, Mumbai" } },
  ];
  return demos.map((d, i) => {
    const prod = store.products[i % store.products.length];
    return {
      id: p(),
      productId: prod.id,
      productName: prod.name,
      qty: d.qty!,
      total: prod.price * (d.qty || 1),
      customer: d.customer!,
      status: d.status as OrderStatus,
      channel: d.channel as "whatsapp" | "form",
      createdAt: new Date(now - i * 86400000 * 1.5).toISOString(),
    };
  });
}

// ───────────────────────────────────────────────────────────────────────────────
// Themes — each one carries a font family for display + accent + complete palette.
// "script" themes use a cursive/script display font for full vibe.
// ───────────────────────────────────────────────────────────────────────────────
export const themes: Record<Theme, {
  label: string; vibe: string;
  bg: string; surface: string; text: string; accent: string;
  fontDisplay: string;
  preview: string;
  /** ribbon color used behind store name in centered hero */
  ribbon: string;
}> = {
  coquette: { label: "Coquette", vibe: "Romantic · Handmade", bg: "#fff6f2", surface: "#fffcf8", text: "#663d48", accent: "#93465c", fontDisplay: "var(--font-display)", preview: "#f4dbe1", ribbon: "#f4dbe1" },
  editorial: { label: "Editorial", vibe: "Luxury · Magazine", bg: "#f4f1e9", surface: "#ffffff", text: "#242420", accent: "#242420", fontDisplay: "var(--font-display)", preview: "#e8e3d8", ribbon: "#e8e3d8" },
  scrapbook: { label: "Scrapbook", vibe: "Personal · Creative", bg: "#f3ebdc", surface: "#fffdf6", text: "#514536", accent: "#7c4838", fontDisplay: "var(--font-display)", preview: "#e9dcc3", ribbon: "#e9dcc3" },
  "pop-club": { label: "Pop Club", vibe: "Expressive · Graphic", bg: "#f5f04d", surface: "#fffdf4", text: "#212127", accent: "#212127", fontDisplay: "var(--font-sans)", preview: "#c8b5f4", ribbon: "#f09fc7" },
  botanical: { label: "Botanical", vibe: "Earthy · Artisan", bg: "#f0f1e5", surface: "#fffef5", text: "#34482f", accent: "#405b36", fontDisplay: "var(--font-display)", preview: "#d5ddc5", ribbon: "#d5ddc5" },
  showroom: { label: "Showroom", vibe: "Immersive · Lookbook", bg: "#edf1f3", surface: "#ffffff", text: "#253841", accent: "#253841", fontDisplay: "var(--font-sans)", preview: "#cbd9df", ribbon: "#cbd9df" },
  social: { label: "Social", vibe: "Visual · Creator", bg: "#fafafa", surface: "#ffffff", text: "#26242c", accent: "#593ca3", fontDisplay: "var(--font-sans)", preview: "#e8e0f3", ribbon: "#e8e0f3" },
  ivory: {
    label: "Ivory", vibe: "Aesthetic · Minimal",
    bg: "#FBF8F3", surface: "#FFFFFF", text: "#0B1020", accent: "#4F46E5",
    fontDisplay: "var(--font-display)",
    preview: "linear-gradient(135deg,#FBF8F3 0%,#F3EEE5 100%)",
    ribbon: "#E8DFCB",
  },
  noir: {
    label: "Noir", vibe: "Premium · Professional",
    bg: "#0B1020", surface: "#13182E", text: "#FBF8F3", accent: "#C7B68A",
    fontDisplay: "var(--font-display)",
    preview: "linear-gradient(135deg,#0B1020 0%,#1E1B4B 100%)",
    ribbon: "#1E1B4B",
  },
  blossom: {
    label: "Blossom", vibe: "Cute · Pastel",
    bg: "#FFF5F7", surface: "#FFFFFF", text: "#4A1D2C", accent: "#E879A8",
    fontDisplay: "var(--font-display)",
    preview: "linear-gradient(135deg,#FFE4EC 0%,#FFF5F7 100%)",
    ribbon: "#FFD4DF",
  },
  funk: {
    label: "Funk", vibe: "Bold · Playful",
    bg: "#FFF8E1", surface: "#FFFFFF", text: "#1B1B1B", accent: "#FF5A1F",
    fontDisplay: "var(--font-sans)",
    preview: "linear-gradient(135deg,#FFE066 0%,#FF5A1F 100%)",
    ribbon: "#FFCB57",
  },
  garden: {
    label: "Garden", vibe: "Floral · Soft",
    bg: "#F2F6EE", surface: "#FFFFFF", text: "#1F2E1A", accent: "#5A7D4E",
    fontDisplay: "var(--font-display)",
    preview: "linear-gradient(135deg,#DCE7CE 0%,#F2F6EE 100%)",
    ribbon: "#DCE7CE",
  },
  midnight: {
    label: "Midnight", vibe: "Royal · Luxe",
    bg: "#0A0F2C", surface: "#121A3D", text: "#E0E7FF", accent: "#A5B4FC",
    fontDisplay: "var(--font-display)",
    preview: "linear-gradient(135deg,#1E1B4B 0%,#4F46E5 100%)",
    ribbon: "#1E1B4B",
  },

  /* ─── new themes ─── */
  coffee: {
    label: "Coffee", vibe: "Warm · Cozy",
    bg: "#EDE0D4", surface: "#FFFFFF", text: "#6B4F4F", accent: "#6B4F4F",
    fontDisplay: "var(--font-display)",
    preview: "linear-gradient(135deg,#6B4F4F 0%,#EDE0D4 100%)",
    ribbon: "#D9C3B1",
  },
  balsam: {
    label: "Balsam", vibe: "Sage · Calm",
    bg: "#F1E5D4", surface: "#FFFFFF", text: "#4A6240", accent: "#7F977B",
    fontDisplay: "var(--font-display)",
    preview: "linear-gradient(135deg,#7F977B 0%,#F1E5D4 100%)",
    ribbon: "#D9D3BD",
  },
  lavender: {
    label: "Lavender", vibe: "Dreamy · Soft",
    bg: "#F5F2EC", surface: "#FFFFFF", text: "#5B4A6F", accent: "#BFA2DB",
    fontDisplay: "var(--font-display)",
    preview: "linear-gradient(135deg,#BFA2DB 0%,#F5F2EC 100%)",
    ribbon: "#E5D6F2",
  },
  velvet: {
    label: "Velvet", vibe: "Editorial · Bold",
    bg: "#CEC0B3", surface: "#FFFFFF", text: "#0D0D0D", accent: "#0D0D0D",
    fontDisplay: "var(--font-display)",
    preview: "linear-gradient(135deg,#0D0D0D 0%,#CEC0B3 100%)",
    ribbon: "#B7A795",
  },
  kona: {
    label: "Kona", vibe: "Earthy · Refined",
    bg: "#E8D8C3", surface: "#FFFFFF", text: "#5C4434", accent: "#856551",
    fontDisplay: "var(--font-display)",
    preview: "linear-gradient(135deg,#856551 0%,#E8D8C3 100%)",
    ribbon: "#D1BEA5",
  },
  vintage: {
    label: "Vintage", vibe: "Romantic · Script",
    bg: "#FBF1DC", surface: "#FFFFFF", text: "#7A2E2E", accent: "#9C3232",
    fontDisplay: "var(--font-script)",
    preview: "linear-gradient(135deg,#FBF1DC 0%,#F1DAB5 100%)",
    ribbon: "#F1DAB5",
  },
};

export const THEME_KEYS = Object.keys(themes) as Theme[];
