"use client";
import { useState, useId, useEffect, type ReactNode, type CSSProperties } from "react";
import "./storefront-dark.css";
import Link from "next/link";
import {instagramLink} from "@/lib/instagram";
import TemplateText from "./TemplateText";
import { type Product, type Store } from "@/lib/store";
import { resolveTemplate, templatePalette } from "./registry";
export function Photo({ src, alt, className = "", eager = false, position = "center" }: {
    src?: string;
    alt: string;
    className?: string;
    eager?: boolean;
    position?: string;
}) {
    const [failed, setFailed] = useState<string | undefined>(undefined);
    return <div className={`boutique-photo ${className}`}>{src && failed !== src ? <img key={src} src={src} alt={alt} style={{ objectPosition: position }} loading={eager ? "eager" : "lazy"} onError={() => setFailed(src)}/> : <div className="boutique-image-fallback" role="img" aria-label={`${alt} — image unavailable`}><span>{alt}</span></div>}</div>;
}
export type TemplateProps = {
    store: Store;
    preview?: boolean;
};
export function useCatalog(store: Store) {
    const [query, setQuery] = useState("");
    const [selectedCategory, setCategory] = useState("All");
    const categories = ["All", ...Array.from(new Set([...store.categories, ...store.products.map(p => p.category).filter((x): x is string => !!x)])).filter(c => c !== "All")];
    const category = categories.includes(selectedCategory) ? selectedCategory : "All";
    const products = store.products.filter(p => (category === "All" || p.category === category) && `${p.name} ${p.description || ""} ${p.category || ""}`.toLowerCase().includes(query.trim().toLowerCase()));
    return { query, setQuery, category, setCategory, categories, products };
}
export type Catalog = ReturnType<typeof useCatalog>;
export function Frame({ store, children, preview }: TemplateProps & {
    children: ReactNode;
}) {
    const theme = resolveTemplate(store.theme), t = templatePalette(theme);
    const [dark, setDark] = useState(false);
    useEffect(() => {
        if (preview) return;
        const media = window.matchMedia('(prefers-color-scheme: dark)');
        const sync = () => {
            let saved: string | null = null;
            try { saved = localStorage.getItem('lume:storefront-appearance'); } catch {}
            setDark(false);
        };
        sync();
        media.addEventListener('change', sync);
        window.addEventListener('storage', sync);
        return () => {
            media.removeEventListener('change', sync);
            window.removeEventListener('storage', sync);
        };
    }, [preview]);
    function toggleAppearance() {
        const next = !dark;
        setDark(next);
        if (!preview) {
            try { localStorage.setItem('lume:storefront-appearance', next ? 'dark' : 'light'); } catch {}
        }
    }
    const palettes = {
        coquette: { bg: '#261B22', text: '#F8E8ED', accent: '#E8A9BF', surface: '#382730' },
        editorial: { bg: '#1C1917', text: '#F4EDE3', accent: '#D9BB91', surface: '#2D2824' },
        scrapbook: { bg: '#272019', text: '#F3E6D1', accent: '#DDB58C', surface: '#3A3026' },
        'pop-club': { bg: '#231A32', text: '#FFF0D5', accent: '#FFD36B', surface: '#38274D' },
        botanical: { bg: '#19251F', text: '#E8EFDF', accent: '#B7D19D', surface: '#293B30' },
        showroom: { bg: '#191C22', text: '#F1EEE8', accent: '#B9C7D8', surface: '#282E37' }
    };
    const palette = dark ? palettes[theme] : t;
    return <div data-storefront-mode={dark ? 'dark' : 'light'} className={`boutique boutique-${theme}${preview ? " boutique-preview" : ""}`} onClick={preview ? e => { const link = (e.target as HTMLElement).closest("a"); if (link && !link.getAttribute("href")?.startsWith("#")) e.preventDefault(); } : undefined} style={{ "--paper": palette.bg, "--ink": palette.text, "--accent": palette.accent, "--surface": palette.surface, "--display": t.fontDisplay } as CSSProperties}>{!preview && <button type="button" className="boutique-appearance-toggle" role="switch" aria-checked={dark} aria-label="Dark mode" title={dark ? 'Switch to light mode' : 'Switch to dark mode'} onClick={toggleAppearance}>{dark ? <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M19 5l-1.5 1.5m-11 11L5 19"/></svg> : <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M20.8 14.2A9 9 0 0 1 9.8 3.2a9 9 0 1 0 11 11Z"/></svg>}</button>}{children}</div>;
}
export function Brand({ store }: TemplateProps) { return <span className="boutique-brand">{store.logoUrl ? <Photo src={store.logoUrl} alt=""/> : null}<span>{store.name || "Your store"}</span></span>; }
export function Contact({ store, children = "Chat with me" }: TemplateProps & {
    children?: ReactNode;
}) { return store.phone ? <a className="boutique-contact" href={`https://wa.me/${(store.phone.replace(/\D/g, "").length===10?"91":"")+store.phone.replace(/\D/g, "")}`} target="_blank" rel="noreferrer"><svg className="creator-chat-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M21 11.5a8.4 8.4 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.4 8.4 0 0 1-3.8-.9L3 21l1.9-5.7a8.4 8.4 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.4 8.4 0 0 1 3.8-.9h.5a8.5 8.5 0 0 1 8 8v.5Z"/><path d="M8 11h8M8 15h5"/></svg><span>{children}</span><svg className="creator-chat-arrow" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M7 17 17 7M7 7h10v10"/></svg></a> : null; }
export function Instagram({ store }: TemplateProps) {
    const href = instagramLink(store.instagram, true);
    if (!href) return null;

    const segments = new URL(href).pathname.split('/').filter(Boolean);
    const username = segments.length === 1 && /^[a-zA-Z0-9._]+$/.test(segments[0]) && !['explore', 'accounts', 'reels', 'direct', 'stories'].includes(segments[0].toLowerCase()) ? segments[0] : null;

    return (
        <a
            className="boutique-instagram"
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={username ? `Visit @${username} on Instagram (opens in a new tab)` : 'Visit Instagram (opens in a new tab)'}
            style={{
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
                minHeight: '44px',
                minWidth: '44px',
                maxWidth: '100%',
                padding: '8px 4px',
                verticalAlign: 'middle',
                textDecoration: 'none',
                lineHeight: 1.4
            }}
        >
            <svg
                width="19"
                height="19"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
                focusable="false"
                style={{ flexShrink: 0 }}
            >
                <rect x="3" y="3" width="18" height="18" rx="5" />
                <circle cx="12" cy="12" r="4" />
                <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
            </svg>
            <span style={{ minWidth: 0, overflowWrap: 'anywhere', fontWeight: 500 }}>
                {username ? `@${username}` : 'Instagram'}
            </span>
        </a>
    );
}
export function Search({ catalog }: {
    catalog: Catalog;
}) { return <label className="boutique-search"><span className="sr-only">Search products</span><input type="search" placeholder="Find something lovely…" value={catalog.query} onChange={e => catalog.setQuery(e.target.value)}/><span aria-hidden="true">⌕</span></label>; }
export function Categories({ catalog }: {
    catalog: Catalog;
    store: Store;
}) {
    if (catalog.categories.length > 6) {
        return (
            <div className="boutique-categories boutique-categories-compact">
                <label className="boutique-category-select">
                    <span className="boutique-category-select-label">Shop by category</span>
                    <select
                        value={catalog.category}
                        onChange={event => catalog.setCategory(event.target.value)}
                    >
                        {catalog.categories.map(category => (
                            <option key={category} value={category}>
                                {category === "All" ? "All categories" : category}
                            </option>
                        ))}
                    </select>
                </label>
            </div>
        );
    }
    return (
        <div className="boutique-categories" aria-label="Product categories">
            {catalog.categories.map(category => (
                <button key={category} type="button" aria-pressed={catalog.category === category} onClick={() => catalog.setCategory(category)}>
                    {category === "All" ? "All pieces" : category}
                </button>
            ))}
        </div>
    );
}
export function ProductLink({ product: p, store, preview, children, className = "" }: TemplateProps & {
    product: Product;
    children: ReactNode;
    className?: string;
}) { return <Link href={`/${store.slug}/p/${p.id}`} onClick={preview ? e => e.preventDefault() : undefined} className={className}>{children}</Link>; }
export function Price({ store, product }: {
    store: Store;
    product: Product;
}) { return <span className="boutique-price">{store.currency}{product.price.toLocaleString("en-IN")}</span>; }
export function SeeProduct(){return <span className="product-see">See product<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14m-6-6 6 6-6 6"/></svg></span>;}
export function Availability({ product }: {
    product: Product;
}) { return <>{!product.inStock && <span className="boutique-sold">Sold out</span>}<div className="boutique-custom-badges">{product.details?.filter(d => d.style === "badge" && (d.label.trim() || d.value.trim())).slice(0, 2).map(d => <span key={d.id}>{d.label}{d.value ? ` · ${d.value}` : ""}</span>)}</div></>; }
export function Empty({ catalog }: {
    catalog: Catalog;
}) { return !catalog.products.length ? <p className="boutique-empty" role="status">{catalog.query || catalog.category !== "All" ? "No pieces found. Try another category or search." : "A new collection is in the making. Come back soon."}</p> : null; }
export function Story({ store, title = "A little about the maker" }: TemplateProps & {
    title?: ReactNode;
}) { return <section className="boutique-story"><TemplateText store={store} field="storyKicker" className="boutique-kicker">THE STORY</TemplateText><h2>{title}</h2><p>{store.about || store.tagline || <TemplateText store={store} field="storyBody">Discover the collection and find something that feels like you.</TemplateText>}</p><Instagram store={store}/></section>; }
export function Credit() { return <Link href="/" className="boutique-credit">Made with Arrlo ↗</Link>; }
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
}) { const src = store.banner; return <Photo key={src || "empty"} eager src={src} alt={`${store.name} — collection cover`} className={className} position={store.bannerPosition || "center"}/>; }
