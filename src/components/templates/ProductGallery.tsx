"use client";
import { useState } from "react";
import type { Product } from "@/lib/store";
import { Photo } from "./shared";
export default function ProductGallery({ product }: {
    product: Product;
<<<<<<< HEAD
}) { const images = Array.from(new Set([product.image, ...(product.images || [])].filter(Boolean))); const [selected, setSelected] = useState<string | undefined>(); const active = Math.max(0, images.indexOf(selected || "")); return <div className="product-gallery"><div className="product-gallery-main"><Photo key={images[active] || "empty"} src={images[active]} alt={product.name} eager/></div>{images.length > 1 && <div className="product-thumbnails" aria-label="Product images">{images.map((src, i) => <button key={src} aria-pressed={active === i} aria-label={`View product image ${i + 1}`} onClick={() => setSelected(src)}><Photo src={src} alt=""/></button>)}</div>}</div>; }
=======
}) { const images = Array.from(new Set([product.image, ...(product.images || [])].filter(Boolean))); const [active, setActive] = useState(0); return <div className="product-gallery"><div className="product-gallery-main"><Photo key={images[active] || "empty"} src={images[active]} alt={product.name} eager/></div>{images.length > 1 && <div className="product-thumbnails" aria-label="Product images">{images.map((src, i) => <button key={src} aria-pressed={active === i} aria-label={`View product image ${i + 1}`} onClick={() => setActive(i)}><Photo src={src} alt=""/></button>)}</div>}</div>; }
>>>>>>> origin/main
