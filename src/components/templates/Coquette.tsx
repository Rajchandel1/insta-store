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
import "./appearance-fixes.css";
import "./coquette-loveletter.css";
import TemplateText from "./TemplateText";

function Bow() {
  return (
    <svg className="cql-bow" viewBox="0 0 120 90" fill="none" aria-hidden="true" focusable="false">
      <g stroke="var(--border-strong)" strokeWidth="1.4" strokeLinejoin="round">
        <path d="M59 35C39 13 15 4 8 20C0 39 24 52 58 43Z" fill="var(--pink)" />
        <path d="M61 35C81 13 105 4 112 20C120 39 96 52 62 43Z" fill="var(--pink)" />
        <path d="M53 41C42 53 35 68 25 81L44 74L50 86C59 70 63 57 63 44Z" fill="var(--pink-medium)" />
        <path d="M67 41C78 53 85 68 95 81L76 74L70 86C61 70 57 57 57 44Z" fill="var(--pink)" />
        <path d="M53 29Q60 26 67 29L69 45Q60 50 51 45Z" fill="var(--pink-medium)" />
      </g>
      <g stroke="var(--bg-surface)" strokeWidth="2" strokeLinecap="round" opacity=".85">
        <path d="M15 22Q27 15 45 29" />
        <path d="M105 22Q93 15 75 29" />
        <path d="M54 34L54 42" />
      </g>
      <g stroke="var(--border-strong)" strokeWidth="1.2" strokeLinecap="round">
        <path d="M17 34Q35 42 50 37" />
        <path d="M103 34Q85 42 70 37" />
        <path d="M49 50Q44 65 37 73" />
        <path d="M71 50Q76 65 83 73" />
      </g>
    </svg>
  );
}

function Hearts() {
  return (
    <svg className="cql-heart-doodle" viewBox="0 0 100 100" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      <path d="M48 44C16 29 21 7 38 14C47 17 48 24 48 24C59 0 82 16 73 31C67 41 57 49 48 58Z" strokeWidth="2.6" />
      <path d="M77 74C56 64 60 50 70 53C76 55 78 60 78 60C86 46 99 55 94 65C90 73 83 79 78 83Z" strokeWidth="2" />
      <path d="M15 70C0 60 5 51 12 55L17 61C22 51 33 58 29 66L17 80Z" strokeWidth="1.8" />
      <path d="M83 10L87 3M92 19L99 16M8 36L1 31" strokeWidth="1.8" />
    </svg>
  );
}

function Arrow() {
  return (
    <svg className="cql-arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M5 12H19M13 6L19 12L13 18" />
    </svg>
  );
}

function Footer({ store }: TemplateProps) {
  return (
    <footer className="cql-footer cql-shell">
      <Bow />
      <Brand store={store} />
      <TemplateText store={store} field="footerNote" as="p" className="cql-footer-note" />
      <div className="cql-footer-links">
        <Contact store={store} />
        <Instagram store={store} />
        <Credit />
      </div>
    </footer>
  );
}

export default function Coquette({ store, preview }: TemplateProps) {
  const catalog = useCatalog(store);
  const collectionId = useCollectionId();
  const storyId = `${collectionId}-story`;
  const photographed = store.products.filter(product => Boolean(product.image));
  const coverProduct = store.banner ? undefined : photographed[0];
  const coverImage = store.banner || coverProduct?.image;
  const secondaryProduct = photographed.find(product => product.image !== coverImage);
  const storyProduct = photographed.find(product => product.image !== coverImage && product.image !== secondaryProduct?.image);

  return (
    <Frame store={store} preview={preview}>
      <div className="cql">
        <nav className="cql-nav cql-shell" aria-label="Store navigation">
          <Brand store={store} />
          <div className="cql-nav-links">
            <a href={`#${collectionId}`}>Collection</a>
            {store.about && <a href={`#${storyId}`}>Our story</a>}
          </div>
          <Contact store={store} />
        </nav>

        <header className="cql-hero cql-shell">
          <div className="cql-hero-copy">
            <TemplateText store={store} field="heroNote" className="cql-love-note" />
            <h1>{store.name || "Something lovely"}</h1>
            <p>{store.tagline || <TemplateText store={store} field="heroDescription" />}</p>
            <a className="cql-primary" href={`#${collectionId}`}>
              <TemplateText store={store} field="shopButton" /> <Arrow />
            </a>
          </div>

          <div className={`cql-photo-scene${secondaryProduct ? " cql-photo-scene-layered" : ""}`}>
            <figure className="cql-cover">
              <Bow />
              {coverProduct ? (
                <Photo src={coverProduct.image} alt={coverProduct.name} eager />
              ) : (
                <HeroPhoto store={store} />
              )}
              <TemplateText store={store} field="coverCaption" as="figcaption" />
            </figure>
            <Hearts />
            {secondaryProduct && (
              <ProductLink product={secondaryProduct} store={store} preview={preview} className="cql-mini-photo">
                <Photo src={secondaryProduct.image} alt={secondaryProduct.name} />
                <span className="cql-mini-caption">{secondaryProduct.name}<Arrow /></span>
              </ProductLink>
            )}
            <TemplateText store={store} field="sceneNote" className="cql-scene-note" decorative />
          </div>
        </header>

        <div className="cql-divider">
          <TemplateText store={store} field="ribbonFirst" />
          <span className="cql-divider-heart">♡</span>
          <TemplateText store={store} field="ribbonSecond" />
          <span className="cql-divider-heart">♡</span>
          <TemplateText store={store} field="ribbonThird" />
        </div>

        <main>
          <section className="cql-shop cql-shell" id={collectionId} aria-labelledby={`${collectionId}-heading`}>
            <div className="cql-shop-heading">
              <div>
                <TemplateText store={store} field="collectionHeading" as="h2" id={`${collectionId}-heading`}>Things to <em>fall for.</em></TemplateText>
                <TemplateText store={store} field="collectionSubtitle" as="p" />
              </div>
              <Search catalog={catalog} />
            </div>

            <Categories catalog={catalog} store={store} />

            <p className="cql-results" aria-live="polite">
              {catalog.products.length} {catalog.products.length === 1 ? "piece" : "pieces"}
              {catalog.category !== "All" ? ` in ${catalog.category}` : " in the collection"}
            </p>

            <div className="cql-products">
              {catalog.products.map((product, index) => (
                <ProductLink key={product.id} product={product} store={store} preview={preview} className="cql-product">
                  <figure className="cql-product-frame">
                    <div className="cql-product-photo">
                      <Photo src={product.image} alt={product.name} />
                      {index % 4 === 0 && <Bow />}
                    </div>
                    <figcaption>
                      <h3>{product.name}</h3>
                      <Price store={store} product={product} />
                      <div className="cql-availability"><Availability product={product} /></div>
                      <SeeProduct />
                    </figcaption>
                  </figure>
                </ProductLink>
              ))}
            </div>
            <Empty catalog={catalog} />
          </section>

          {store.about && (
            <section className="cql-about" id={storyId}>
              <div className="cql-shell">
                <div className={`cql-letter${storyProduct ? " cql-letter-with-photo" : ""}`}>
                  <Bow />
                  <div className="cql-letter-copy">
                    <TemplateText store={store} field="storyHeading" as="h2">A little <em>love letter.</em></TemplateText>
                    <p>{store.about}</p>
                    <div className="cql-letter-links">
                      <Contact store={store}>Say hello</Contact>
                      <Instagram store={store} />
                    </div>
                    <div className="cql-signature"><TemplateText store={store} field="signaturePrefix" /> {store.name}</div>
                  </div>
                  {storyProduct && (
                    <figure className="cql-letter-photo">
                      <Photo src={storyProduct.image} alt={storyProduct.name} />
                      <TemplateText store={store} field="storyPhotoCaption" as="figcaption" />
                    </figure>
                  )}
                </div>
              </div>
            </section>
          )}
        </main>

        <Footer store={store} />
      </div>
    </Frame>
  );
}

export function CoquetteProduct({ store, gallery, info, reviews }: ProductPresentationProps) {
  return (
    <Frame store={store}>
      <div className="cql">
        <DetailHeader store={store} />
        <main className="cql-detail cql-shell">
          <div className="cql-detail-gallery">
            <Bow />
            {gallery}
            <p className="cql-detail-caption">A little closer to lovely.</p>
          </div>
          <article className="cql-detail-info">{info}</article>
        </main>
        <section className="cql-reviews cql-shell">{reviews}</section>
        <Footer store={store} />
      </div>
    </Frame>
  );
}
