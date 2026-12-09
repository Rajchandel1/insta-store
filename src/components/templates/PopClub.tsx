"use client";
<<<<<<< HEAD
import { Frame, HeroPhoto, Brand, Contact, Instagram, Photo, Search, Categories, ProductLink, SeeProduct, Price, Availability, Empty, Credit, useCatalog, useCollectionId, DetailHeader, type TemplateProps, type ProductPresentationProps } from "./shared";
export default function PopClub({ store, preview }: TemplateProps) {
    const c = useCatalog(store), id = useCollectionId();
    return <Frame store={store} preview={preview}>
 <nav className="pop-nav"><Brand store={store}/><Contact store={store}/></nav>
 <header className="pop-hero"><div><span className="pop-sticker">SMALL SHOP. BIG PERSONALITY.</span><h1>{store.name}</h1><p>{store.tagline || "Good finds for people with very good taste."}</p><a href={`#${id}`} className="pop-button">LET’S GO SHOPPING ↗</a></div><div className="pop-hero-image"><HeroPhoto store={store}/></div></header>
 <div className="pop-marquee"><span>GOOD FINDS / GOOD MOOD / YOUR NEXT FAVOURITE /</span></div>
 <section className="pop-shop" id={id}><div className="pop-shop-heading"><h2>The good stuff</h2><Search catalog={c}/></div><Categories catalog={c} store={store}/><div className="pop-products">{c.products.map(p => <ProductLink key={p.id} product={p} store={store} preview={preview} className="pop-product"><div className="pop-card-top"><span>{p.category || store.category}</span><span aria-hidden="true">↗</span></div><div className="pop-image"><Photo src={p.image} alt={p.name}/><Availability product={p}/></div><SeeProduct/><div className="pop-card-bottom"><h3>{p.name}</h3><Price store={store} product={p}/></div></ProductLink>)}</div><Empty catalog={c}/></section>
=======
import { Frame, HeroPhoto, Brand, Contact, Instagram, Photo, Search, Categories, ProductLink, Price, Availability, Empty, Credit, useCatalog, useCollectionId, DetailHeader, type TemplateProps, type ProductPresentationProps } from "./shared";
export default function PopClub({ store, preview }: TemplateProps) {
    const c = useCatalog(store), id = useCollectionId();
    return <Frame store={store} preview={preview}>
 <nav className="pop-nav"><Brand store={store}/><a className="pop-nav-shop" href={`#${id}`}>SHOP THE GOOD STUFF ↗</a></nav>
 <header className="pop-hero"><div><span className="pop-sticker">SMALL SHOP. BIG PERSONALITY.</span><h1>{store.name}</h1><p>{store.tagline || "Good finds for people with very good taste."}</p><a href={`#${id}`} className="pop-button">LET’S GO SHOPPING ↗</a></div><div className="pop-hero-image"><HeroPhoto store={store}/><span className="pop-burst" aria-hidden="true">OH<br />YES!</span></div></header>
 <div className="pop-marquee"><span>GOOD FINDS / GOOD MOOD / YOUR NEXT FAVOURITE /</span></div>
 <section className="pop-shop" id={id}><div className="pop-shop-heading"><h2>The good stuff</h2><Search catalog={c}/></div><Categories catalog={c} store={store}/><div className="pop-products">{c.products.map(p => <ProductLink key={p.id} product={p} store={store} preview={preview} className="pop-product"><div className="pop-card-top"><span>{p.category || store.category}</span><span aria-hidden="true">↗</span></div><div className="pop-image"><Photo src={p.image} alt={p.name}/><Availability product={p}/></div><div className="pop-card-bottom"><h3>{p.name}</h3><Price store={store} product={p}/></div></ProductLink>)}</div><Empty catalog={c}/></section>
>>>>>>> origin/main
 <section className="pop-about"><span className="boutique-kicker">MEET THE CLUB</span><h2>A little independent.<br />A lot of personality.</h2><p>{store.about || store.tagline || "We’re a small shop with an eye for things that make your day."}</p><Instagram store={store}/></section><footer className="pop-footer"><h2>KEEP IN TOUCH ↗</h2><Contact store={store}/><Brand store={store}/><Credit /></footer></Frame>;
}
export function PopClubProduct({ store, gallery, info, reviews }: ProductPresentationProps) { return <Frame store={store}><DetailHeader store={store}/><div className="pop-detail-banner">MEET YOUR NEXT FAVOURITE /</div><main className="pop-detail"><div className="pop-detail-image">{gallery}</div><article className="pop-detail-info">{info}</article></main><section className="pop-detail-reviews">{reviews}</section><footer className="pop-footer"><Brand store={store}/><Credit /></footer></Frame>; }
