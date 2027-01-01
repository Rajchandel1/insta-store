"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import TemplateTextPreview from "./TemplateTextPreview";
import type { TemplateContent } from "@/lib/template-content";
import SafeImage from "./SafeImage";
import "./templates/appearance-fixes.css";
import { previewStore } from "@/lib/preview";
import { type Store, type Theme } from "@/lib/store";
import { templateKeys, templateInfo, resolveTemplate, templatePalette, type TemplateId } from "./templates/registry";
export default function ThemePicker({ store, value, onSelect }: {
    store: Store;
    value: Theme;
    onSelect: (theme: Theme, content?: TemplateContent) => void | boolean | Promise<void | boolean>;
}) {
    const [open, setOpen] = useState<TemplateId | null>(null);
    const selectingRef = useRef(false);
    const base = useMemo(() => previewStore(store), [store]);
    return <><div className="template-picker">{templateKeys.map(key => <article onClick={()=>setOpen(key)} className="template-choice" data-selected={resolveTemplate(value) === key} key={key}>
 <div className="theme-card-preview relative" style={{background:templatePalette(key).bg,color:templatePalette(key).text}}><div className="p-4" aria-hidden="true"><div className="truncate text-center text-xs font-semibold uppercase tracking-widest">{store.name||"Your store"}</div><div className="mt-2 grid grid-cols-3 gap-2">{base.products.slice(0,3).map(p=><SafeImage key={p.id} src={p.image} alt="" className="aspect-square w-full rounded-lg object-cover"/>)}</div><div className="mt-3 h-1.5 w-1/3 rounded-full" style={{background:templatePalette(key).accent}}/></div><button type="button" className="absolute inset-0 w-full" onClick={()=>setOpen(key)} aria-label={`Open ${templateInfo[key].title} preview`}/></div>
 <div className="template-choice-copy"><div className="template-choice-heading"><h3>{templateInfo[key].title}</h3>{resolveTemplate(value) === key && <span>✓ Selected</span>}</div><p>{templateInfo[key].detail}</p><small>{templateInfo[key].businesses}</small><div className="template-choice-actions"><button type="button" onClick={() => setOpen(key)} aria-label={`Preview ${templateInfo[key].title}`}>Preview ↗</button><button type="button" aria-pressed={resolveTemplate(value) === key} onClick={e => {e.stopPropagation();onSelect(key)}}>{resolveTemplate(value) === key ? "Selected" : "Select template"}</button></div></div></article>)}</div>
 {open && (
    <PreviewDialog
      key={open}
      theme={open}
      store={base}
      onClose={() => {
        if (!selectingRef.current) setOpen(null);
      }}
      onSelect={async content => {
        if (selectingRef.current) return false;
        selectingRef.current = true;
        try {
          const result = await onSelect(open, content);
          if (result === false) return false;
          setOpen(null);
          return true;
        } finally {
          selectingRef.current = false;
        }
      }}
    />
 )}</>;
}
function PreviewDialog({ theme, store, onClose, onSelect }: {
    theme: TemplateId;
    store: Store;
    onClose: () => void;
    onSelect: (content?: TemplateContent) => void | boolean | Promise<void | boolean>;
}) {
    const ref = useRef<HTMLDialogElement>(null);
    useEffect(() => { const dialog = ref.current;
        const opener = document.activeElement instanceof HTMLElement ? document.activeElement : null;
        dialog?.showModal(); const previous = document.body.style.overflow; document.body.style.overflow = "hidden"; return () => { dialog?.close(); document.body.style.overflow = previous; opener?.focus(); }; }, []);
    return createPortal(
        <dialog
            ref={ref}
            className="template-preview-native"
            onCancel={event => { event.preventDefault(); onClose(); }}
            onClick={event => { if (event.target === event.currentTarget) onClose(); }}
            aria-label={`${templateInfo[theme].title} template preview`}
        >
            <div className="template-preview-panel">
                <TemplateTextPreview
                    store={{ ...store, theme }}
                    title={`${templateInfo[theme].title} · ${store.products.every(p => p.id.startsWith("preview-")) ? "Sample collection" : "Your store preview"}`}
                    onSelect={onSelect}
                    onClose={onClose}
                />
            </div>
        </dialog>,
        document.body
    );
}
