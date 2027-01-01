"use client";

import {
  Frame,
  HeroPhoto,
  Brand,
  Contact,
  Instagram,
  Photo,
  Search,
  Categories,
  ProductLink,
  SeeProduct,
  Price,
  Availability,
  Empty,
  Credit,
  useCatalog,
  useCollectionId,
  DetailHeader,
  type TemplateProps,
  type ProductPresentationProps
} from "./shared";
import "./pop-club-street.css";
import TemplateText from "./TemplateText";

function Arrow() {
  return (
    <svg className="pcx-arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4 12H20M13 5L20 12L13 19" />
    </svg>
  );
}

function Star() {
  return (
    <svg className="pcx-star" viewBox="0 0 64 64" aria-hidden="true" focusable="false">
      <path d="M32 3L39 22L57 10L48 28L61 34L44 40L49 58L33 47L20 61L20 43L3 42L16 31L5 15L24 21Z" fill="currentColor" stroke="var(--text-primary)" strokeWidth="2.8" strokeLinejoin="round" />
    </svg>
  );
}

function Scribble() {
  return (
    <svg className="pcx-scribble" viewBox="0 0 100 38" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M3 24C22 4 36 1 26 16S19 36 43 15S72 0 57 18S54 34 79 14L96 6" />
      <path d="M72 33L90 24" />
    </svg>
  );
}

function Smile() {
  return (
    <svg className="pcx-smile" viewBox="0 0 48 48" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
      <circle cx="24" cy="24" r="21" />
      <path d="M17 15L16 21M29 15L28 21M13 28Q24 40 35 27" fill="none" />
    </svg>
  );
}

function Blob() {
  return (
    <svg className="pcx-blob" viewBox="0 0 320 280" preserveAspectRatio="none" aria-hidden="true">
      <path d="M64 48C18 29 5 81 31 109C-10 140 10 182 51 179C26 218 68 254 105 226C119 284 178 273 190 235C233 274 288 245 263 205C312 212 332 162 288 140C330 98 288 60 251 72C269 22 209 0 187 39C149-5 94 12 108 51C94 31 76 32 64 48Z" fill="currentColor" />
    </svg>
  );
}

export default function PopClub({ store, preview }: TemplateProps) {
  const catalog = useCatalog(store);
  const collectionId = useCollectionId();
  const storyId = `${collectionId}-story`;
  const photographedProducts = store.products.filter(product => Boolean(product.image));
  const coverProduct = store.banner ? undefined : photographedProducts[0];
  const coverImage = store.banner || coverProduct?.image;
  const collageProducts = photographedProducts.filter(product => product.image !== coverImage).slice(0, 2);
  const count = store.products.length;

  return (
    <Frame store={store} preview={preview}>
      <div className="pcx">
        <nav className="pcx-nav pcx-shell" aria-label="Store navigation">
          <Brand store={store} />
          <div className="pcx-nav-links">
            <a href={`#${collectionId}`}>Shop</a>
            <a href={`#${storyId}`}>About</a>
            <Contact store={store} />
          </div>
        </nav>

        <header className="pcx-hero pcx-shell">
          <div className="pcx-hero-copy">
            <h1><TemplateText store={store} field="heroTitle" /><TemplateText store={store} field="heroTitleSecond" /></h1>
            <p>{store.tagline || <TemplateText store={store} field="heroDescription" />}</p>
            <div className="pcx-hero-actions">
              <a className="pcx-primary" href={`#${collectionId}`}><TemplateText store={store} field="shopButton" /> <Arrow /></a>
              <span className="pcx-count">{count} {count === 1 ? "product" : "products"} to explore</span>
            </div>
          </div>

          <div className="pcx-collage">
            <Blob />
            <Star />
            <figure className="pcx-main-photo">
              <span className="pcx-tape" aria-hidden="true" />
              {coverProduct ? (
                <Photo src={coverProduct.image} alt={coverProduct.name} eager />
              ) : (
                <HeroPhoto store={store} />
              )}
              <figcaption className="pcx-photo-caption">
                <TemplateText store={store} field="coverCaption" />
                <span aria-hidden="true">↗</span>
              </figcaption>
            </figure>
            {collageProducts.map(product => (
              <ProductLink key={product.id} product={product} store={store} preview={preview} className="pcx-mini-photo">
                <Photo src={product.image} alt={product.name} />
                <span>{product.name}</span>
              </ProductLink>
            ))}
            <div className="pcx-collage-bottom">
              <TemplateText store={store} field="collageNote" className="pcx-handnote" />
              <Smile />
            </div>
          </div>
        </header>

        <div className="pcx-ribbon">
          <TemplateText store={store} field="ribbonFirst" /><span className="pcx-ribbon-dot" aria-hidden="true">✳</span>
          <TemplateText store={store} field="ribbonSecond" /><span className="pcx-ribbon-dot" aria-hidden="true">✳</span>
          <TemplateText store={store} field="ribbonThird" />
        </div>

        <main>
          <section className="pcx-shop" id={collectionId} aria-labelledby={`${collectionId}-heading`}>
            <div className="pcx-shell">
              <TemplateText store={store} field="collectionLabel" className="pcx-shop-kicker" />
              <div className="pcx-shop-heading">
                <TemplateText store={store} field="collectionHeading" as="h2" id={`${collectionId}-heading`}>The good <span>stuff.</span></TemplateText>
                <Search catalog={catalog} />
              </div>
              <Categories catalog={catalog} store={store} />
              <p className="pcx-results" aria-live="polite">
                {catalog.products.length} {catalog.products.length === 1 ? "product" : "products"}
                {catalog.category !== "All" ? ` in ${catalog.category}` : " in the collection"}
              </p>

              <div className="pcx-products">
                {catalog.products.map(product => (
                  <ProductLink key={product.id} product={product} store={store} preview={preview} className="pcx-product">
                    <figure className="pcx-product-frame">
                      <div className="pcx-product-photo">
                        <Photo src={product.image} alt={product.name} />
                      </div>
                      <figcaption>
                        <span className="pcx-product-category">{product.category || store.category}</span>
                        <h3>{product.name}</h3>
                        <span className="pcx-price-label"><Price store={store} product={product} /></span>
                        <div className="pcx-badges"><Availability product={product} /></div>
                        <SeeProduct />
                      </figcaption>
                    </figure>
                  </ProductLink>
                ))}
              </div>
              <Empty catalog={catalog} />
            </div>
          </section>

          <section id={storyId} className="pcx-about pcx-shell">
            <div className="pcx-about-poster">
              <Star />
              <p><TemplateText store={store} field="posterFirst" /> <TemplateText store={store} field="posterSecond" /></p>
              <Scribble />
            </div>
            <div className="pcx-about-copy">
              <TemplateText store={store} field="storyLabel" className="pcx-kicker" />
              <TemplateText store={store} field="storyHeading" as="h2" />
              <p>{store.about || store.tagline || <TemplateText store={store} field="storyBody" />}</p>
              <div className="pcx-about-links">
                <Contact store={store}>Get in touch</Contact>
                <Instagram store={store} />
              </div>
            </div>
          </section>
        </main>

        <footer className="pcx-footer pcx-shell">
          <Brand store={store} />
          <Instagram store={store} />
          <Credit />
          <TemplateText store={store} field="footerNote" as="p" className="pcx-footer-note" />
        </footer>
      </div>
    </Frame>
  );
}

export function PopClubProduct({ store, gallery, info, reviews }: ProductPresentationProps) {
  return (
    <Frame store={store}>
      <div className="pcx">
        <DetailHeader store={store} />
        <div className="pcx-detail-banner">MEET YOUR NEXT FAVOURITE /</div>
        <main className="pcx-detail pcx-shell">
          <div className="pcx-detail-gallery">
            {gallery}
            <p className="pcx-detail-caption">Good things deserve a closer look.</p>
          </div>
          <article className="pcx-detail-info">
            <span className="pcx-kicker">The good stuff</span>
            {info}
          </article>
        </main>
        <section className="pcx-reviews pcx-shell">
          <div className="pcx-section-heading"><h2>Word on the street.</h2><Smile /></div>
          {reviews}
        </section>
        <footer className="pcx-footer pcx-shell">
          <Brand store={store} />
          <Contact store={store} />
          <Instagram store={store} />
          <Credit />
          <p className="pcx-footer-note">Stay curious. Stay yourself.</p>
        </footer>
      </div>
    </Frame>
  );
}
