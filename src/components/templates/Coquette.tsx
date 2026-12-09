"use client";
<<<<<<< HEAD
import { Frame, HeroPhoto, Brand, Contact, Instagram, Photo, Search, Categories, ProductLink, SeeProduct, Price, Availability, Empty, Story, Credit, useCatalog, useCollectionId, DetailHeader, type TemplateProps, type ProductPresentationProps } from "./shared";
=======
import { Frame, HeroPhoto, Brand, Contact, Instagram, Photo, Search, Categories, ProductLink, Price, Availability, Empty, Story, Credit, useCatalog, useCollectionId, DetailHeader, type TemplateProps, type ProductPresentationProps } from "./shared";
>>>>>>> origin/main
export default function Coquette({ store, preview }: TemplateProps) {
    const c = useCatalog(store), id = useCollectionId();
    return <Frame store={store} preview={preview}>
 <div className="cq-announcement">A small shop. A little love. A lovely find.</div>
<<<<<<< HEAD
 <nav className="cq-nav"><a href={`#${id}`}>The collection</a><Brand store={store}/><Contact store={store}/></nav>
 <header className="cq-hero"><div className="cq-hero-copy"><span className="boutique-kicker">FOR THE LOVE OF LITTLE THINGS</span><h1>{store.name}</h1><p>{store.tagline || "Pretty little pieces, chosen with a whole lot of heart."}</p><a href={`#${id}`} className="cq-button">Find your lovely thing </a></div><div className="cq-photos"><HeroPhoto store={store}/>{store.products[1] && <Photo src={store.products[1].image} alt={store.products[1].name} className="cq-small-photo"/>}<span className="cq-photo-note">with love, always</span></div></header>
 <section id={id} className="cq-shop"><div className="cq-shop-heading"><span className="boutique-kicker">THE LOVELY LITTLE COLLECTION</span><h2>Something to fall for.</h2><Search catalog={c}/></div><Categories catalog={c} store={store}/><div className="cq-products">{c.products.map(p => <ProductLink key={p.id} product={p} store={store} preview={preview} className="cq-product"><div className="cq-product-frame"><Photo src={p.image} alt={p.name}/><Availability product={p}/></div><SeeProduct/><div className="cq-product-label"><span>{p.category || store.category}</span><h3>{p.name}</h3><Price store={store} product={p}/></div></ProductLink>)}</div><Empty catalog={c}/></section>
=======
 <nav className="cq-nav"><a href={`#${id}`}>The collection</a><Brand store={store}/><Contact store={store} children="Say bonjour ↗"/></nav>
 <header className="cq-hero"><div className="cq-hero-copy"><span className="boutique-kicker">FOR THE LOVE OF LITTLE THINGS</span><h1>{store.name}</h1><p>{store.tagline || "Pretty little pieces, chosen with a whole lot of heart."}</p><a href={`#${id}`} className="cq-button">Find your lovely thing </a></div><div className="cq-photos"><HeroPhoto store={store}/>{store.products[1] && <Photo src={store.products[1].image} alt={store.products[1].name} className="cq-small-photo"/>}<span className="cq-photo-note">with love, always</span></div></header>
 <section id={id} className="cq-shop"><div className="cq-shop-heading"><span className="boutique-kicker">THE LOVELY LITTLE COLLECTION</span><h2>Something to fall for.</h2><Search catalog={c}/></div><Categories catalog={c} store={store}/><div className="cq-products">{c.products.map(p => <ProductLink key={p.id} product={p} store={store} preview={preview} className="cq-product"><div className="cq-product-frame"><Photo src={p.image} alt={p.name}/><Availability product={p}/></div><div className="cq-product-label"><span>{p.category || store.category}</span><h3>{p.name}</h3><Price store={store} product={p}/></div></ProductLink>)}</div><Empty catalog={c}/></section>
>>>>>>> origin/main
 <Story store={store} title="From our hands, to your heart."/><footer className="cq-footer"><Brand store={store}/><p>A little corner of lovely.</p><Instagram store={store}/><Credit /></footer></Frame>;
}
export function CoquetteProduct({ store, product, gallery, info, reviews }: ProductPresentationProps) { return <Frame store={store}><DetailHeader store={store}/><main className="cq-detail"><div className="cq-detail-photo">{gallery}<p>with love, from {store.name}</p></div><div className="cq-detail-info">{info}</div></main><section className="cq-detail-reviews">{reviews}</section><footer className="cq-footer"><Brand store={store}/><Credit /></footer></Frame>; }
