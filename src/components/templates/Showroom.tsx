"use client";

import { useState } from "react";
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
import TemplateText from "./TemplateText";
import "./showroom-studio.css";

function Arrow({ direction = "right" }: { direction?: "left" | "right" | "diagonal" }) {
  return (
    <svg className="srx-arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {direction === "left" ? <path d="M20 12H4M11 5L4 12L11 19" /> : direction === "diagonal" ? <path d="M5 19L19 5M7 5H19V17" /> : <path d="M4 12H20M13 5L20 12L13 19" />}
    </svg>
  );
}

function Footer({ store }: TemplateProps) {
  return (
    <footer className="srx-footer">
      <div className="srx-shell srx-footer-inner">
        <Brand store={store} />
        <div className="srx-footer-links">
          <Instagram store={store} />
          <Contact store={store} />
        </div>
        <Credit />
      </div>
    </footer>
  );
}

export default function Showroom({ store, preview }: TemplateProps) {
  const catalog = useCatalog(store);
  const collectionId = useCollectionId();
  const storyId = `${collectionId}-story`;
  const [slideIndex, setSlideIndex] = useState(0);
  const photographed = store.products.filter(product => Boolean(product.image));
  const slides = Array.from(new Set([
    ...(store.banner ? [store.banner] : []),
    ...photographed.map(product => product.image)
  ].filter((source): source is string => Boolean(source)))).slice(0, 5);
  const activeIndex = slides.length ? slideIndex % slides.length : 0;
  const activeSource = slides[activeIndex];
  const isBanner = Boolean(store.banner && activeSource === store.banner);
  const activeProduct = photographed.find(product => product.image === activeSource);
  const storyProduct = photographed.find(product => product.image !== slides[0]) || photographed[0];
  const storyImage = storyProduct?.image || store.banner;

  function moveSlide(direction: number) {
    if (slides.length < 2) return;
    setSlideIndex(current => (current % slides.length + direction + slides.length) % slides.length);
  }

  return (
    <Frame store={store} preview={preview}>
      <div className="srx">
        <nav className="srx-nav srx-shell" aria-label="Store navigation">
          <Brand store={store} />
          <div className="srx-nav-links">
            <a href={`#${collectionId}`}>Collection</a>
            {store.about && <a href={`#${storyId}`}>About</a>}
          </div>
          <Contact store={store} />
        </nav>

        <header className="srx-hero srx-shell">
          <h1 className="srx-masthead">{store.name || "Showroom"}</h1>

          <div className="srx-hero-intro">
            <p>{store.tagline || <TemplateText store={store} field="heroDescription" />}</p>
            <a href={`#${collectionId}`} className="srx-primary">
              <TemplateText store={store} field="shopButton" />
              <Arrow direction="diagonal" />
            </a>
          </div>

          <section className="srx-showcase" aria-label="Featured collection photographs">
            <div className={`srx-stage${isBanner ? " srx-stage-banner" : " srx-stage-product"}`}>
              {activeSource ? (
                <Photo
                  key={activeSource}
                  src={activeSource}
                  alt={isBanner ? `${store.name} collection` : activeProduct?.name || `${store.name} collection`}
                  position={isBanner ? store.bannerPosition || "center" : "center"}
                  eager={activeIndex === 0}
                />
              ) : (
                <HeroPhoto store={store} />
              )}
            </div>

            <div className="srx-showcase-bottom">
              <div className="srx-showcase-caption" aria-live="polite">
                {!isBanner && activeProduct ? (
                  <ProductLink product={activeProduct} store={store} preview={preview} className="srx-feature-link">
                    <span>{activeProduct.name}</span>
                    <Arrow direction="diagonal" />
                  </ProductLink>
                ) : (
                  <span>{store.name || "The collection"}</span>
                )}
                <TemplateText store={store} field="coverCaption" as="p" className="srx-exhibition-caption" />
              </div>

              {slides.length > 1 && (
                <div className="srx-slider-controls">
                  <span className="srx-slide-count" aria-live="polite">{String(activeIndex + 1).padStart(2, "0")} / {String(slides.length).padStart(2, "0")}</span>
                  <button type="button" aria-label="Previous photograph" onClick={() => moveSlide(-1)}><Arrow direction="left" /></button>
                  <button type="button" aria-label="Next photograph" onClick={() => moveSlide(1)}><Arrow /></button>
                </div>
              )}
            </div>
          </section>
        </header>

        <main>
          <section id={collectionId} className="srx-collection" aria-labelledby={`${collectionId}-heading`}>
            <div className="srx-shell srx-section-heading">
              <TemplateText store={store} field="collectionHeading" as="h2" id={`${collectionId}-heading`} />
              <span>{store.products.length} {store.products.length === 1 ? "product" : "products"}</span>
            </div>

            <div className="srx-filter-band">
              <div className="srx-shell srx-toolbar">
                <Search catalog={catalog} />
                <Categories catalog={catalog} store={store} />
              </div>
            </div>

            <div className="srx-shell srx-catalogue">
              <p className="srx-results" aria-live="polite">
                Showing {catalog.products.length} {catalog.products.length === 1 ? "product" : "products"}
                {catalog.category !== "All" ? ` in ${catalog.category}` : ""}
              </p>

              <div className="srx-products">
                {catalog.products.map(product => (
                  <ProductLink key={product.id} product={product} store={store} preview={preview} className="srx-product">
                    <figure className="srx-product-frame">
                      <div className="srx-product-image">
                        <Photo src={product.image} alt={product.name} />
                      </div>
                      <figcaption>
                        <div className="srx-product-title">
                          <h3>{product.name}</h3>
                          <Arrow direction="diagonal" />
                        </div>
                        <div className="srx-product-meta">
                          <Price store={store} product={product} />
                          {product.category && <span>{product.category}</span>}
                        </div>
                        <div className="srx-availability"><Availability product={product} /></div>
                        <SeeProduct />
                      </figcaption>
                    </figure>
                  </ProductLink>
                ))}
              </div>
              <Empty catalog={catalog} />
            </div>
          </section>

          {store.about && (
            <section id={storyId} className={`srx-story srx-shell${storyImage ? " srx-story-with-image" : ""}`}>
              <div className="srx-story-copy">
                <TemplateText store={store} field="storyLabel" className="srx-eyebrow" />
                <TemplateText store={store} field="storyHeading" as="h2" />
                <p>{store.about}</p>
                <div className="srx-story-links">
                  <Contact store={store}>Get in touch</Contact>
                  <Instagram store={store} />
                </div>
              </div>
              {storyImage && (
                <figure className="srx-story-image">
                  <Photo src={storyImage} alt={storyProduct?.name || `${store.name} collection`} position={storyProduct ? "center" : store.bannerPosition || "center"} />
                </figure>
              )}
            </section>
          )}

          <section className="srx-finale">
            <div className="srx-shell srx-finale-inner">
              <div>
                <TemplateText store={store} field="finaleHeading" as="h2" />
                <TemplateText store={store} field="finaleSubtitle" as="p" />
              </div>
              <a href={`#${collectionId}`} className="srx-outline-link">
                <TemplateText store={store} field="finaleButton" />
                <Arrow direction="diagonal" />
              </a>
            </div>
          </section>
        </main>

        <Footer store={store} />
      </div>
    </Frame>
  );
}

export function ShowroomProduct({ store, gallery, info, reviews }: ProductPresentationProps) {
  return (
    <Frame store={store}>
      <div className="srx srx-detail-page">
        <DetailHeader store={store} />
        <main className="srx-detail srx-shell">
          <div className="srx-detail-gallery">{gallery}</div>
          <article className="srx-detail-info">{info}</article>
        </main>
        <section className="srx-reviews srx-shell">{reviews}</section>
        <Footer store={store} />
      </div>
    </Frame>
  );
}
