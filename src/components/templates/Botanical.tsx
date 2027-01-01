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
import "./botanical-garden.css";
import TemplateText from "./TemplateText";

function Ornament() {
  return (
    <svg className="btg-ornament" viewBox="0 0 120 36" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M60 18C44 2 27 2 28 13C29 23 51 22 60 18C69 14 91 13 92 23C93 34 76 34 60 18Z" />
      <path d="M60 18C49 34 35 34 38 25C41 16 53 12 60 18C67 24 79 20 82 11C85 2 71 2 60 18Z" />
      <path d="M28 18H5M92 18H115" />
      <path d="M60 4V8M60 28V32" />
      <circle cx="60" cy="18" r="2.5" fill="currentColor" stroke="none" />
    </svg>
  );
}

function Flower({ x, y, scale = 1, rotation = 0 }: { x: number; y: number; scale?: number; rotation?: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rotation}) scale(${scale})`}>
      {[0, 60, 120, 180, 240, 300].map(angle => (
        <ellipse key={angle} cx="0" cy="-15" rx="14" ry="23" transform={`rotate(${angle})`} fill="var(--petal-light)" stroke="var(--petal-medium)" strokeWidth=".8" />
      ))}
      {[30, 102, 174, 246, 318].map(angle => (
        <ellipse key={angle} cx="0" cy="-8" rx="10" ry="17" transform={`rotate(${angle})`} fill="var(--petal-medium)" stroke="var(--petal-dark)" strokeWidth=".55" />
      ))}
      <circle r="7" fill="var(--flower-center)" />
      <circle r="3.2" fill="var(--petal-dark)" />
      <g fill="none" stroke="var(--petal-dark)" strokeWidth=".6" opacity=".6">
        <path d="M-3-10Q-10-22-3-30M10-5Q24-10 29-5M4 12Q10 25 4 31M-12 3Q-23 8-29 2" />
      </g>
    </g>
  );
}

function FloralSpray({ side }: { side: "left" | "right" }) {
  return (
    <svg className={`btg-floral btg-floral-${side}`} viewBox="0 0 240 360" fill="none" aria-hidden="true" focusable="false">
      <g stroke="var(--leaf-dark)" strokeWidth="2" strokeLinecap="round">
        <path d="M111 360C110 278 122 203 78 126C53 82 61 46 87 18" />
        <path d="M111 360C150 284 173 245 151 177C140 144 162 111 191 89" />
        <path d="M111 350C60 303 39 263 46 211C49 182 26 155 11 146" />
        <path d="M112 316C161 294 205 286 219 243" />
        <path d="M108 270C68 226 73 180 105 144" />
      </g>
      <g fill="var(--leaf-light)" stroke="var(--leaf-dark)" strokeWidth=".8">
        <path d="M80 129C31 125 22 86 26 60C64 76 83 99 80 129Z" />
        <path d="M89 151C98 104 135 91 160 98C145 137 117 152 89 151Z" />
        <path d="M106 203C58 198 44 164 46 143C85 150 107 178 106 203Z" />
        <path d="M119 224C131 184 167 178 194 186C175 219 147 232 119 224Z" />
        <path d="M151 176C114 153 116 121 128 103C153 124 160 150 151 176Z" />
        <path d="M48 239C15 241 1 217 0 197C31 200 47 217 48 239Z" />
        <path d="M60 275C69 238 95 226 120 235C105 270 87 280 60 275Z" />
        <path d="M166 292C173 258 199 246 225 253C210 279 190 293 166 292Z" />
      </g>
      <g fill="var(--leaf-dark)">
        <path d="M72 94C83 65 113 49 134 53C122 80 98 96 72 94Z" />
        <path d="M107 248C74 245 63 219 66 201C95 209 109 228 107 248Z" />
        <path d="M154 217C188 209 209 222 216 241C185 249 162 237 154 217Z" />
        <path d="M74 311C42 312 26 290 24 269C55 273 76 290 74 311Z" />
      </g>
      <g fill="none" stroke="var(--leaf-dark)" strokeWidth=".7" opacity=".7">
        <path d="M80 129L31 68M89 151L150 104M106 203L52 151M119 224L184 191M151 176L130 112M60 275L111 240M166 292L216 258" />
      </g>
      <Flower x={89} y={31} scale={.62} rotation={12} />
      <Flower x={190} y={91} scale={.77} rotation={25} />
      <Flower x={104} y={148} scale={.42} />
      <Flower x={33} y={174} scale={.53} rotation={-18} />
      <Flower x={190} y={257} scale={1.02} rotation={16} />
      <Flower x={64} y={310} scale={.84} rotation={-9} />
      <g fill="var(--flower-center)" stroke="var(--petal-dark)" strokeWidth=".5">
        <circle cx="148" cy="65" r="4" />
        <circle cx="158" cy="73" r="3" />
        <circle cx="144" cy="77" r="2.6" />
        <circle cx="30" cy="115" r="3.5" />
        <circle cx="23" cy="107" r="2.6" />
        <circle cx="35" cy="102" r="3" />
      </g>
    </svg>
  );
}

export default function Botanical({ store, preview }: TemplateProps) {
  const catalog = useCatalog(store);
  const collectionId = useCollectionId();
  const storyId = `${collectionId}-story`;
  const fallbackProduct = store.products.find(product => Boolean(product.image));

  return (
    <Frame store={store} preview={preview}>
      <div className="btg">
        <nav className="btg-nav btg-shell" aria-label="Store navigation">
          <Brand store={store} />
          <div className="btg-nav-links">
            <a href={`#${collectionId}`}>Collection</a>
            <a href={`#${storyId}`}>Our story</a>
            <Contact store={store}>Say hello</Contact>
          </div>
        </nav>

        <header className="btg-hero">
          <div className="btg-hero-content">
            <Ornament />
            <TemplateText store={store} field="heroKicker" className="btg-eyebrow" />
            <h1>{store.name || "A garden of little things"}</h1>
            <p>{store.tagline || <TemplateText store={store} field="heroDescription" />}</p>
            <a className="btg-primary" href={`#${collectionId}`}>
              <TemplateText store={store} field="shopButton" />
              <span aria-hidden="true">↗</span>
            </a>
          </div>

          <div className="btg-hero-scene">
            <FloralSpray side="left" />
            <figure className="btg-cover">
              {!store.banner && fallbackProduct ? (
                <Photo src={fallbackProduct.image} alt={fallbackProduct.name} eager />
              ) : (
                <HeroPhoto store={store} />
              )}
              <TemplateText store={store} field="coverCaption" as="figcaption" />
            </figure>
            <FloralSpray side="right" />
          </div>
          <div className="btg-garden-wave" aria-hidden="true" />
        </header>

        <main>
          <section className="btg-collection" id={collectionId} aria-labelledby={`${collectionId}-heading`}>
            <div className="btg-shell">
              <div className="btg-collection-heading">
                <TemplateText store={store} field="collectionLabel" className="btg-eyebrow" />
                <TemplateText store={store} field="collectionHeading" as="h2" id={`${collectionId}-heading`} />
                <TemplateText store={store} field="collectionSubtitle" as="p" />
              </div>

              <div className="btg-toolbar">
                <Search catalog={catalog} />
                <Categories catalog={catalog} store={store} />
              </div>

              <p className="btg-results" aria-live="polite">
                {catalog.products.length} {catalog.products.length === 1 ? "piece" : "pieces"}
                {catalog.category !== "All" ? ` in ${catalog.category}` : " to discover"}
              </p>

              <div className="btg-products">
                {catalog.products.map(product => (
                  <ProductLink
                    key={product.id}
                    product={product}
                    store={store}
                    preview={preview}
                    className="btg-product"
                  >
                    <figure className="btg-product-frame">
                      <div className="btg-product-image">
                        <Photo src={product.image} alt={product.name} />
                      </div>
                      <figcaption>
                        <span className="btg-product-category">{product.category || store.category}</span>
                        <h3>{product.name}</h3>
                        <Price store={store} product={product} />
                        <div className="btg-availability">
                          <Availability product={product} />
                        </div>
                        <SeeProduct />
                      </figcaption>
                    </figure>
                  </ProductLink>
                ))}
              </div>
              <Empty catalog={catalog} />
            </div>
          </section>

          <div className="btg-about" id={storyId}>
            <div className="btg-about-paper">
              <FloralSpray side="left" />
              <FloralSpray side="right" />
              <div className="btg-about-content">
                <Ornament />
                <Story store={store} title={<TemplateText store={store} field="storyHeading" />} />
                <p className="btg-signature"><TemplateText store={store} field="signaturePrefix" /> {store.name || "the maker"}</p>
                <Ornament />
              </div>
            </div>
          </div>
        </main>

        <footer className="btg-footer btg-shell">
          <Ornament />
          <Brand store={store} />
          <TemplateText store={store} field="footerNote" as="p" />
          <div className="btg-footer-actions">
            <Contact store={store}>Get in touch</Contact>
            <Instagram store={store} />
            <Credit />
          </div>
        </footer>
      </div>
    </Frame>
  );
}

export function BotanicalProduct({ store, gallery, info, reviews }: ProductPresentationProps) {
  return (
    <Frame store={store}>
      <div className="btg">
        <DetailHeader store={store} />
        <main className="btg-detail btg-shell">
          <div className="btg-detail-gallery">
            {gallery}
            <p className="btg-detail-caption">From the botanical collection</p>
          </div>
          <article className="btg-detail-info">
            <Ornament />
            <span className="btg-eyebrow">A closer look</span>
            {info}
          </article>
        </main>
        <section className="btg-reviews btg-shell">
          <Ornament />
          {reviews}
        </section>
        <footer className="btg-footer btg-shell">
          <Ornament />
          <Brand store={store} />
          <p>Thank you for visiting our little garden.</p>
          <div className="btg-footer-actions">
            <Contact store={store}>Get in touch</Contact>
            <Instagram store={store} />
            <Credit />
          </div>
        </footer>
      </div>
    </Frame>
  );
}
