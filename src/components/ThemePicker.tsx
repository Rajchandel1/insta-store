"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import StoreTemplate from "./StoreTemplate";
<<<<<<< HEAD
import SafeImage from "./SafeImage";
import { previewStore } from "@/lib/preview";
import { type Store, type Theme } from "@/lib/store";
import { templateKeys, templateInfo, resolveTemplate, templatePalette, type TemplateId } from "./templates/registry";
=======
import { type Store, type Theme, type Product } from "@/lib/store";
import { templateKeys, templateInfo, resolveTemplate, type TemplateId } from "./templates/registry";
const samples: Product[] = [
    { id: "preview-one", name: "Tulip Art Print", price: 649, image: "/template-samples/tulips.jpg", category: "Objects", inStock: true },
    { id: "preview-two", name: "Blossom Sticker", price: 799, image: "/template-samples/flower.jpg", category: "Botanicals", inStock: true },
    { id: "preview-three", name: "A Little Love Note", price: 499, image: "/template-samples/letter.jpg", category: "Objects", inStock: true },
];
>>>>>>> origin/main
export default function ThemePicker({ store, value, onSelect }: {
    store: Store;
    value: Theme;
    onSelect: (theme: Theme) => void;
}) {
    const [open, setOpen] = useState<TemplateId | null>(null);
<<<<<<< HEAD
    const base = useMemo(() => previewStore(store), [store]);
    return <><div className="template-picker">{templateKeys.map(key => <article onClick={()=>setOpen(key)} className="template-choice" data-selected={resolveTemplate(value) === key} key={key}>
 <div className="theme-card-preview relative" style={{background:templatePalette(key).bg,color:templatePalette(key).text}}><div className="p-4" aria-hidden="true"><div className="truncate text-center text-xs font-semibold uppercase tracking-widest">{store.name||"Your store"}</div><div className="mt-2 grid grid-cols-3 gap-2">{base.products.slice(0,3).map(p=><SafeImage key={p.id} src={p.image} alt="" className="aspect-square w-full rounded-lg object-cover"/>)}</div><div className="mt-3 h-1.5 w-1/3 rounded-full" style={{background:templatePalette(key).accent}}/></div><button type="button" className="absolute inset-0 w-full" onClick={()=>setOpen(key)} aria-label={`Open ${templateInfo[key].title} preview`}/></div>
 <div className="template-choice-copy"><div className="template-choice-heading"><h3>{templateInfo[key].title}</h3>{resolveTemplate(value) === key && <span>✓ Selected</span>}</div><p>{templateInfo[key].detail}</p><small>{templateInfo[key].businesses}</small><div className="template-choice-actions"><button type="button" onClick={() => setOpen(key)} aria-label={`Preview ${templateInfo[key].title}`}>Preview ↗</button><button type="button" aria-pressed={resolveTemplate(value) === key} onClick={e => {e.stopPropagation();onSelect(key)}}>{resolveTemplate(value) === key ? "Selected" : "Select template"}</button></div></div></article>)}</div>
=======
    const base = useMemo(() => store.products.length ? store : { ...store, products: samples, categories: ["Objects", "Botanicals"] }, [store]);
    return <><div className="template-picker">{templateKeys.map(key => <article className="template-choice" data-selected={resolveTemplate(value) === key} key={key}>
 <div className="template-thumbnail" aria-hidden="true" ref={el => { el?.setAttribute("inert", ""); }}><div className="template-thumbnail-inner"><StoreTemplate store={{ ...base, products: base.products.slice(0, 3), theme: key }} preview/></div></div>
 <div className="template-choice-copy"><div className="template-choice-heading"><h3>{templateInfo[key].title}</h3>{resolveTemplate(value) === key && <span>✓ Selected</span>}</div><p>{templateInfo[key].detail}</p><small>{templateInfo[key].businesses}</small><div className="template-choice-actions"><button type="button" onClick={() => setOpen(key)} aria-label={`Preview ${templateInfo[key].title}`}>Preview ↗</button><button type="button" aria-pressed={resolveTemplate(value) === key} onClick={() => onSelect(key)}>{resolveTemplate(value) === key ? "Selected" : "Select template"}</button></div></div></article>)}</div>
>>>>>>> origin/main
 {open && <PreviewDialog theme={open} store={base} onClose={() => setOpen(null)} onSelect={() => { onSelect(open); setOpen(null); }}/>}</>;
}
function PreviewDialog({ theme, store, onClose, onSelect }: {
    theme: TemplateId;
    store: Store;
    onClose: () => void;
    onSelect: () => void;
}) {
    const ref = useRef<HTMLDialogElement>(null);
    useEffect(() => { const dialog = ref.current;
        const opener = document.activeElement instanceof HTMLElement ? document.activeElement : null;
        dialog?.showModal(); const previous = document.body.style.overflow; document.body.style.overflow = "hidden"; return () => { dialog?.close(); document.body.style.overflow = previous; opener?.focus(); }; }, []);
    return createPortal(<dialog ref={ref} className="template-preview-native" onCancel={onClose} onClick={e => { if (e.target === e.currentTarget)
<<<<<<< HEAD
        onClose(); }} aria-label={`${templateInfo[theme].title} template preview`}><div className="template-preview-panel"><div className="template-preview-toolbar"><span>{templateInfo[theme].title} · {store.products.every(p=>p.id.startsWith("preview-")) ? "Sample collection" : "Your store preview"}</span><div><button type="button" onClick={onSelect}>Use this template</button><button type="button" onClick={onClose} aria-label="Close preview">Close ×</button></div></div><StoreTemplate store={{ ...store, theme }} preview/></div></dialog>, document.body);
=======
        onClose(); }} aria-label={`${templateInfo[theme].title} template preview`}><div className="template-preview-panel"><div className="template-preview-toolbar"><span>{templateInfo[theme].title} · {store.products === samples ? "Sample collection" : "Your store preview"}</span><div><button type="button" onClick={onSelect}>Use this template</button><button type="button" onClick={onClose} aria-label="Close preview">Close ×</button></div></div><StoreTemplate store={{ ...store, theme }} preview/></div></dialog>, document.body);
>>>>>>> origin/main
}
