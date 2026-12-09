"use client";
<<<<<<< HEAD
import { Frame, HeroPhoto, Brand, Contact, Instagram, Photo, Search, Categories, ProductLink, SeeProduct, Price, Availability, Empty, Credit, useCatalog, useCollectionId, DetailHeader, type TemplateProps, type ProductPresentationProps } from "./shared";
export default function Showroom({ store, preview }: TemplateProps) {
    const c = useCatalog(store), id = useCollectionId();
    return <Frame store={store} preview={preview}>
 <nav className="sh-nav"><Brand store={store}/><div><a href={`#${id}`}>Browse the showroom</a><Contact store={store}/></div></nav>
 <header className="sh-cover"><div className="sh-cover-image"><HeroPhoto store={store}/></div><div className="sh-cover-label"><span>{store.category}</span></div><div className="sh-intro"><h1>{store.name}</h1><div><p>{store.tagline || "A new perspective on the everyday."}</p><a href={`#${id}`}>Step inside the collection ↓</a></div></div></header>
 <section className="sh-collection" id={id}><div className="sh-collection-heading"><div><span className="boutique-kicker">A CLOSER LOOK</span><h2>Objects in good company.</h2></div><Search catalog={c}/></div><Categories catalog={c} store={store}/><div className="sh-products">{c.products.map(p => <ProductLink key={p.id} product={p} store={store} preview={preview} className="sh-product"><div className="sh-product-image"><Photo src={p.image} alt={p.name}/><Availability product={p}/></div><SeeProduct/><div className="sh-product-caption"><div><span>{p.category || store.category}</span><h3>{p.name}</h3></div><Price product={p} store={store}/></div></ProductLink>)}</div><Empty catalog={c}/></section>
=======
import { Frame, HeroPhoto, Brand, Contact, Instagram, Photo, Search, Categories, ProductLink, Price, Availability, Empty, Credit, useCatalog, useCollectionId, DetailHeader, type TemplateProps, type ProductPresentationProps } from "./shared";
export default function Showroom({ store, preview }: TemplateProps) {
    const c = useCatalog(store), id = useCollectionId();
    return <Frame store={store} preview={preview}>
 <nav className="sh-nav"><Brand store={store}/><div><a href={`#${id}`}>Browse the showroom</a><Contact store={store} children="Enquire ↗"/></div></nav>
 <header className="sh-cover"><div className="sh-cover-image"><HeroPhoto store={store}/></div><div className="sh-cover-label"><span>{store.category}</span><span>THE COLLECTION / 01</span></div><div className="sh-intro"><h1>{store.name}</h1><div><p>{store.tagline || "A new perspective on the everyday."}</p><a href={`#${id}`}>Step inside the collection ↓</a></div></div></header>
 <section className="sh-collection" id={id}><div className="sh-collection-heading"><div><span className="boutique-kicker">A CLOSER LOOK</span><h2>Objects in good company.</h2></div><Search catalog={c}/></div><Categories catalog={c} store={store}/><div className="sh-products">{c.products.map((p, i) => <ProductLink key={p.id} product={p} store={store} preview={preview} className="sh-product"><div className="sh-product-image"><Photo src={p.image} alt={p.name}/><Availability product={p}/><span className="sh-product-index">{String(i + 1).padStart(2, "0")}</span></div><div className="sh-product-caption"><div><span>{p.category || store.category}</span><h3>{p.name}</h3></div><Price product={p} store={store}/></div></ProductLink>)}</div><Empty catalog={c}/></section>
>>>>>>> origin/main
 <section className="sh-studio"><div><span className="boutique-kicker">OUR POINT OF VIEW</span><h2>Made for the way you live.</h2></div><div><p>{store.about || store.tagline || "A collection with a point of view. Thoughtfully chosen things that feel at home in your everyday."}</p><Instagram store={store}/></div></section>
 <footer className="sh-footer"><Brand store={store}/><div><Contact store={store}/><Credit /></div><span>INDEPENDENT BY DESIGN.</span></footer></Frame>;
}
export function ShowroomProduct({ store, gallery, info, reviews }: ProductPresentationProps) { return <Frame store={store}><DetailHeader store={store}/><main className="sh-detail"><section className="sh-detail-gallery">{gallery}<span className="boutique-kicker">FORM / DETAIL / EVERYDAY</span></section><article className="sh-detail-info">{info}</article></main><section className="sh-detail-reviews">{reviews}</section><footer className="sh-footer"><Brand store={store}/><Credit /></footer></Frame>; }
