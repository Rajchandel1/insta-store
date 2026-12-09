"use client";
<<<<<<< HEAD
import { Frame, HeroPhoto, Brand, Contact, Photo, Search, Categories, ProductLink, SeeProduct, Price, Availability, Empty, Story, Credit, useCatalog, useCollectionId, DetailHeader, type TemplateProps, type ProductPresentationProps } from "./shared";
export default function Scrapbook({ store, preview }: TemplateProps) {
    const c = useCatalog(store), id = useCollectionId();
    return <Frame store={store} preview={preview}>
 <nav className="sc-nav"><span className="sc-notebook-label">THE MAKER’S NOTEBOOK</span><Contact store={store}/></nav>
 <header className="sc-hero"><div className="sc-title"><span className="boutique-kicker">A COLLECTION OF HAPPY LITTLE THINGS</span><h1>{store.name}</h1><p>{store.tagline || "Made slowly. Loved dearly. Ready for your story."}</p><a href={`#${id}`} className="sc-button">Take a little look ↓</a></div><div className="sc-collage"><figure className="sc-polaroid"><HeroPhoto store={store}/><figcaption>the things we make</figcaption></figure>{store.products[1] && <figure className="sc-polaroid sc-second"><Photo src={store.products[1].image} alt={store.products[1].name}/><figcaption>your next favourite</figcaption></figure>}</div></header>
 <Story store={store} title="A note from behind the scenes."/>
 <section id={id} className="sc-shop"><div className="sc-shop-heading"><h2>Fresh from my desk <span aria-hidden="true">↴</span></h2><Search catalog={c}/></div><Categories catalog={c} store={store}/><div className="sc-products">{c.products.map(p => <ProductLink key={p.id} product={p} store={store} preview={preview} className="sc-product"><figure><Photo src={p.image} alt={p.name}/><Availability product={p}/><SeeProduct/><figcaption><h3>{p.name}</h3><Price store={store} product={p}/></figcaption></figure></ProductLink>)}</div><Empty catalog={c}/></section>
=======
import { Frame, HeroPhoto, Brand, Contact, Photo, Search, Categories, ProductLink, Price, Availability, Empty, Story, Credit, useCatalog, useCollectionId, DetailHeader, type TemplateProps, type ProductPresentationProps } from "./shared";
export default function Scrapbook({ store, preview }: TemplateProps) {
    const c = useCatalog(store), id = useCollectionId();
    return <Frame store={store} preview={preview}>
 <nav className="sc-nav"><span className="sc-notebook-label">THE MAKER’S NOTEBOOK</span><Contact store={store} children="Leave me a note ↗"/></nav>
 <header className="sc-hero"><div className="sc-title"><span className="boutique-kicker">A COLLECTION OF HAPPY LITTLE THINGS</span><h1>{store.name}</h1><p>{store.tagline || "Made slowly. Loved dearly. Ready for your story."}</p><a href={`#${id}`} className="sc-button">Take a little look ↓</a></div><div className="sc-collage"><figure className="sc-polaroid"><HeroPhoto store={store}/><figcaption>the things we make</figcaption></figure>{store.products[1] && <figure className="sc-polaroid sc-second"><Photo src={store.products[1].image} alt={store.products[1].name}/><figcaption>your next favourite</figcaption></figure>}</div></header>
 <Story store={store} title="A note from behind the scenes."/>
 <section id={id} className="sc-shop"><div className="sc-shop-heading"><h2>Fresh from my desk <span aria-hidden="true">↴</span></h2><Search catalog={c}/></div><Categories catalog={c} store={store}/><div className="sc-products">{c.products.map((p, i) => <ProductLink key={p.id} product={p} store={store} preview={preview} className="sc-product"><figure><Photo src={p.image} alt={p.name}/><Availability product={p}/><figcaption><span className="sc-piece-number">no. {i + 1}</span><h3>{p.name}</h3><Price store={store} product={p}/></figcaption></figure></ProductLink>)}</div><Empty catalog={c}/></section>
>>>>>>> origin/main
 <footer className="sc-footer"><p>Thanks for stopping by my little corner.</p><Brand store={store}/><Credit /></footer></Frame>;
}
export function ScrapbookProduct({ store, gallery, info, reviews }: ProductPresentationProps) { return <Frame store={store}><DetailHeader store={store}/><main className="sc-detail"><figure className="sc-detail-photo">{gallery}<figcaption>a closer look at something lovely</figcaption></figure><article className="sc-detail-note"><span className="boutique-kicker">FROM THE MAKER’S DESK</span>{info}</article></main><section className="sc-detail-reviews">{reviews}</section><footer className="sc-footer"><Brand store={store}/><Credit /></footer></Frame>; }
