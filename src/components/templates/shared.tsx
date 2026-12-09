"use client";
import { useState, useId, type ReactNode, type CSSProperties } from "react";
import Link from "next/link";
<<<<<<< HEAD
import {instagramLink} from "@/lib/instagram";
=======
>>>>>>> origin/main
import { type Product, type Store } from "@/lib/store";
import { resolveTemplate, templatePalette } from "./registry";
export function Photo({ src, alt, className = "", eager = false, position = "center" }: {
    src?: string;
    alt: string;
    className?: string;
    eager?: boolean;
    position?: string;
}) {
<<<<<<< HEAD
    const [failed, setFailed] = useState<string | undefined>(undefined);
    return <div className={`boutique-photo ${className}`}>{src && failed !== src ? <img key={src} src={src} alt={alt} style={{ objectPosition: position }} loading={eager ? "eager" : "lazy"} onError={() => setFailed(src)}/> : <div className="boutique-image-fallback" role="img" aria-label={`${alt} — image unavailable`}><span>{alt}</span></div>}</div>;
=======
    const [failed, setFailed] = useState(false);
    return <div className={`boutique-photo ${className}`}>{src && !failed ? <img key={src} src={src} alt={alt} style={{ objectPosition: position }} loading={eager ? "eager" : "lazy"} onError={() => setFailed(true)}/> : <div className="boutique-image-fallback" role="img" aria-label={`${alt} — image unavailable`}><span>{alt}</span></div>}</div>;
>>>>>>> origin/main
}
export type TemplateProps = {
    store: Store;
    preview?: boolean;
};
export function useCatalog(store: Store) {
    const [query, setQuery] = useState("");
<<<<<<< HEAD
    const [selectedCategory, setCategory] = useState("All");
    const categories = ["All", ...Array.from(new Set([...store.categories, ...store.products.map(p => p.category).filter((x): x is string => !!x)])).filter(c => c !== "All")];
    const category = categories.includes(selectedCategory) ? selectedCategory : "All";
=======
    const [category, setCategory] = useState("All");
    const categories = ["All", ...Array.from(new Set([...store.categories, ...store.products.map(p => p.category).filter((x): x is string => !!x)])).filter(c => c !== "All")];
>>>>>>> origin/main
    const products = store.products.filter(p => (category === "All" || p.category === category) && `${p.name} ${p.description || ""} ${p.category || ""}`.toLowerCase().includes(query.trim().toLowerCase()));
    return { query, setQuery, category, setCategory, categories, products };
}
export type Catalog = ReturnType<typeof useCatalog>;
export function Frame({ store, children, preview }: TemplateProps & {
    children: ReactNode;
}) {
    const theme = resolveTemplate(store.theme), t = templatePalette(theme);
<<<<<<< HEAD
    return <div className={`boutique boutique-${theme}${preview ? " boutique-preview" : ""}`} onClick={preview ? e => { const link = (e.target as HTMLElement).closest("a"); if (link && !link.getAttribute("href")?.startsWith("#")) e.preventDefault(); } : undefined} style={{ "--paper": t.bg, "--ink": t.text, "--accent": t.accent, "--surface": t.surface, "--display": t.fontDisplay } as CSSProperties}>{children}</div>;
}
export function Brand({ store }: TemplateProps) { return <span className="boutique-brand">{store.logoUrl ? <Photo src={store.logoUrl} alt=""/> : null}<span>{store.name || "Your store"}</span></span>; }
export function Contact({ store, children = "Chat with me" }: TemplateProps & {
    children?: ReactNode;
}) { return store.phone ? <a className="boutique-contact" href={`https://wa.me/${(store.phone.replace(/\D/g, "").length===10?"91":"")+store.phone.replace(/\D/g, "")}`} target="_blank" rel="noreferrer"><svg className="creator-chat-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M21 11.5a8.4 8.4 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.4 8.4 0 0 1-3.8-.9L3 21l1.9-5.7a8.4 8.4 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.4 8.4 0 0 1 3.8-.9h.5a8.5 8.5 0 0 1 8 8v.5Z"/><path d="M8 11h8M8 15h5"/></svg><span>{children}</span><svg className="creator-chat-arrow" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M7 17 17 7M7 7h10v10"/></svg></a> : null; }
export function Instagram({ store }: TemplateProps) { const href=instagramLink(store.instagram,true); return href ? <a href={href} target="_blank" rel="noreferrer">Instagram &nearr;</a> : null; }
=======
    return <div className={`boutique boutique-${theme}${preview ? " boutique-preview" : ""}`} style={{ "--paper": t.bg, "--ink": t.text, "--accent": t.accent, "--surface": t.surface, "--display": t.fontDisplay } as CSSProperties}>{children}</div>;
}
export function Brand({ store }: TemplateProps) { return <span className="boutique-brand">{store.logoUrl ? <Photo src={store.logoUrl} alt=""/> : null}<span>{store.name || "Your store"}</span></span>; }
export function Contact({ store, children = "WhatsApp ↗" }: TemplateProps & {
    children?: ReactNode;
}) { return store.phone ? <a className="boutique-contact" href={`https://wa.me/${store.phone.replace(/\D/g, "")}`} target="_blank" rel="noreferrer">{children}</a> : null; }
export function Instagram({ store }: TemplateProps) { return store.instagram ? <a href={`https://instagram.com/${store.instagram.replace(/^@/, "")}`} target="_blank" rel="noreferrer">@{store.instagram.replace(/^@/, "")} ↗</a> : null; }
>>>>>>> origin/main
export function Search({ catalog }: {
    catalog: Catalog;
}) { return <label className="boutique-search"><span className="sr-only">Search products</span><input type="search" placeholder="Find something lovely…" value={catalog.query} onChange={e => catalog.setQuery(e.target.value)}/><span aria-hidden="true">⌕</span></label>; }
export function Categories({ catalog }: {
    catalog: Catalog;
    store: Store;
}) { return <div className="boutique-categories" aria-label="Product categories">{catalog.categories.map(c => <button key={c} aria-pressed={catalog.category === c} onClick={() => catalog.setCategory(c)}>{c === "All" ? "All pieces" : c}</button>)}</div>; }
export function ProductLink({ product: p, store, preview, children, className = "" }: TemplateProps & {
    product: Product;
    children: ReactNode;
    className?: string;
}) { return <Link href={`/${store.slug}/p/${p.id}`} onClick={preview ? e => e.preventDefault() : undefined} className={className}>{children}</Link>; }
export function Price({ store, product }: {
    store: Store;
    product: Product;
}) { return <span className="boutique-price">{store.currency}{product.price.toLocaleString("en-IN")}</span>; }
<<<<<<< HEAD
export function SeeProduct(){return <span className="product-see">See product<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14m-6-6 6 6-6 6"/></svg></span>;}
=======
>>>>>>> origin/main
export function Availability({ product }: {
    product: Product;
}) { return <>{!product.inStock && <span className="boutique-sold">Sold out</span>}<div className="boutique-custom-badges">{product.details?.filter(d => d.style === "badge" && (d.label.trim() || d.value.trim())).slice(0, 2).map(d => <span key={d.id}>{d.label}{d.value ? ` · ${d.value}` : ""}</span>)}</div></>; }
export function Empty({ catalog }: {
    catalog: Catalog;
}) { return !catalog.products.length ? <p className="boutique-empty" role="status">{catalog.query || catalog.category !== "All" ? "No pieces found. Try another category or search." : "A new collection is in the making. Come back soon."}</p> : null; }
export function Story({ store, title = "A little about the maker" }: TemplateProps & {
    title?: string;
}) { return <section className="boutique-story"><span className="boutique-kicker">THE STORY</span><h2>{title}</h2><p>{store.about || store.tagline || "An independent shop with a personal point of view and a love for the little things."}</p><Instagram store={store}/></section>; }
export function Credit() { return <Link href="/" className="boutique-credit">Made with Lumé ↗</Link>; }
export function useCollectionId() { return `collection-${useId().replace(/:/g, "")}`; }
export function ProductDetails({ product }: {
    product: Product;
}) { return <div className="product-details">{product.details?.filter(d => d.label.trim() || d.value.trim()).map(d => <div key={d.id} className={`product-detail detail-${d.style}`}><span>{d.label}</span>{d.value && <strong>{d.value}</strong>}</div>)}</div>; }
export type ProductPresentationProps = {
    store: Store;
    product: Product;
    gallery: ReactNode;
    info: ReactNode;
    reviews: ReactNode;
};
export function DetailHeader({ store }: TemplateProps) { return <nav className="detail-nav" aria-label="Product navigation"><Link href={`/${store.slug}`}>← All pieces</Link><Brand store={store}/><Contact store={store}/></nav>; }
export function HeroPhoto({ store, className = "" }: TemplateProps & {
    className?: string;
}) { const src = store.banner || store.products.find(p => p.image)?.image; return <Photo key={src || "empty"} eager src={src} alt={store.banner ? `${store.name} — collection cover` : store.products.find(p => p.image)?.name || store.name} className={className} position={store.bannerPosition || "center"}/>; }
