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
  Story,
  Credit,
  useCatalog,
  useCollectionId,
  DetailHeader,
  type TemplateProps,
  type ProductPresentationProps
} from "./shared";
import "./scrapbook-moodboard.css";
import TemplateText from "./TemplateText";

function Arrow({ curved = false }: { curved?: boolean }) {
  return curved ? (
    <svg className="scm-doodle-arrow" viewBox="0 0 80 80" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M65 7C68 25 58 43 38 44C20 45 16 31 27 28C43 23 50 53 14 67" />
      <path d="M27 68L13 68L18 54" />
    </svg>
  ) : (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M5 12H19M12 5L19 12L12 19" />
    </svg>
  );
}

export default function Scrapbook({ store, preview }: TemplateProps) {
  const catalog = useCatalog(store);
  const collectionId = useCollectionId();
  const photographedProducts = store.products.filter(product => Boolean(product.image));
  const coverProduct = store.banner ? undefined : photographedProducts[0];
  const pinnedProducts = photographedProducts.filter(product => product.id !== coverProduct?.id).slice(0, 2);
  const count = store.products.length;

  return (
    <Frame store={store} preview={preview}>
      <div className="scm">
        <nav className="scm-nav" aria-label="Store navigation">
          <Brand store={store} />
          <Contact store={store}>Say hello</Contact>
        </nav>

        <header className="scm-hero">
          <div className="scm-intro">
            <TemplateText store={store} field="heroKicker" className="scm-kicker" />
            <h1>{store.name || "A little collection"}</h1>
            <p>{store.tagline || <TemplateText store={store} field="heroDescription" />}</p>
            <div className="scm-intro-actions">
              <a className="scm-shop-link" href={`#${collectionId}`}>
                <TemplateText store={store} field="shopButton" /> <Arrow />
              </a>
              <span className="scm-handwriting scm-collection-note">{count} {count === 1 ? "little find" : "little finds"}</span>
            </div>
          </div>

          <div className={`scm-board${pinnedProducts.length === 0 ? " scm-board-empty" : ""}`}>
            <figure className="scm-board-cover">
              <span className="scm-tape" aria-hidden="true" />
              {coverProduct ? (
                <Photo src={coverProduct.image} alt={coverProduct.name} eager />
              ) : (
                <HeroPhoto store={store} />
              )}
              <TemplateText store={store} field="coverCaption" as="figcaption" />
            </figure>

            <div className="scm-board-side-note">
              <span className="scm-sticker" />
              <TemplateText store={store} field="sideNote" className="scm-handwriting" />
              <Arrow curved />
            </div>

            {pinnedProducts.map((product, index) => (
              <ProductLink
                key={product.id}
                product={product}
                store={store}
                preview={preview}
                className={`scm-board-item ${index === 0 ? "scm-board-item-one" : "scm-board-item-two"}`}
              >
                <span className="scm-pin" aria-hidden="true" />
                <Photo src={product.image} alt={product.name} />
                <span className="scm-photo-label">{product.name}</span>
              </ProductLink>
            ))}

            <TemplateText store={store} field="boardCaption" className="scm-handwriting scm-board-caption" decorative />
          </div>
        </header>

        <main>
          <section id={collectionId} className="scm-shop" aria-labelledby={`${collectionId}-heading`}>
            <div className="scm-section-index">
              <TemplateText store={store} field="collectionLabel" />
              <span>{count} {count === 1 ? "PIECE" : "PIECES"}</span>
            </div>

            <div className="scm-shop-heading">
              <div>
                <TemplateText store={store} field="collectionHeading" as="h2" id={`${collectionId}-heading`} />
                <TemplateText store={store} field="collectionSubtitle" as="p" className="scm-handwriting" />
              </div>
              <Search catalog={catalog} />
            </div>

            <Categories catalog={catalog} store={store} />

            <p className="scm-result-count" aria-live="polite">
              {catalog.products.length} {catalog.products.length === 1 ? "product" : "products"}
              {catalog.category !== "All" ? ` in ${catalog.category}` : " to explore"}
            </p>

            <div className="scm-products">
              {catalog.products.map((product, index) => (
                <ProductLink key={product.id} product={product} store={store} preview={preview} className="scm-product">
                  <figure className="scm-product-paper">
                    <div className="scm-product-photo">
                      <Photo src={product.image} alt={product.name} />
                      <span className="scm-product-number" aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
                    </div>
                    <figcaption>
                      <h3>{product.name}</h3>
                      <Price store={store} product={product} />
                      <div className="scm-badges">
                        <Availability product={product} />
                      </div>
                      <SeeProduct />
                    </figcaption>
                  </figure>
                </ProductLink>
              ))}
            </div>

            <Empty catalog={catalog} />
          </section>

          <div className="scm-about">
            <div className="scm-section-index">
              <TemplateText store={store} field="storyLabel" />
              <TemplateText store={store} field="storySideLabel" />
            </div>
            <div className="scm-letter">
              <span className="scm-tape" aria-hidden="true" />
              <div className="scm-letter-decoration" aria-hidden="true"><span /><span /></div>
              <Story store={store} title={<TemplateText store={store} field="storyHeading" />} />
              <p className="scm-handwriting scm-signature"><TemplateText store={store} field="signaturePrefix" /> {store.name || "the maker"}</p>
            </div>
          </div>
        </main>

        <footer className="scm-footer">
          <TemplateText store={store} field="footerNote" as="p" className="scm-handwriting scm-footer-note" />
          <Brand store={store} />
          <Contact store={store}>Get in touch</Contact>
          <Instagram store={store} />
          <Credit />
        </footer>
      </div>
    </Frame>
  );
}

export function ScrapbookProduct({ store, gallery, info, reviews }: ProductPresentationProps) {
  return (
    <Frame store={store}>
      <div className="scm">
        <DetailHeader store={store} />
        <main className="scm-detail">
          <div className="scm-detail-gallery">
            <span className="scm-tape" aria-hidden="true" />
            {gallery}
            <p className="scm-handwriting">A closer look.</p>
          </div>
          <article className="scm-detail-info">
            <span className="scm-kicker">From the collection</span>
            {info}
          </article>
        </main>
        <section className="scm-reviews">
          <div className="scm-section-index">
            <span>NOTES FROM CUSTOMERS</span>
            <span aria-hidden="true">♡</span>
          </div>
          <div className="scm-review-paper">{reviews}</div>
        </section>
        <footer className="scm-footer">
          <p className="scm-handwriting scm-footer-note">Thanks for stopping by.</p>
          <Brand store={store} />
          <Instagram store={store} />
          <Credit />
        </footer>
      </div>
    </Frame>
  );
}
