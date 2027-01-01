"use client";
import { useEffect, useRef, type ReactNode } from "react";
import { createPortal } from "react-dom";
export default function ShoppingDialog({ children, label, onClose, wide = false }: {
    children: ReactNode;
    label: string;
    onClose: () => void;
    wide?: boolean;
}) {
    const ref = useRef<HTMLDialogElement>(null);
    useEffect(() => { const dialog = ref.current;
        const opener = document.activeElement instanceof HTMLElement ? document.activeElement : null;
        dialog?.showModal(); const previous = document.body.style.overflow; document.body.style.overflow = "hidden"; return () => { dialog?.close(); document.body.style.overflow = previous; opener?.focus(); }; }, []);
    return createPortal(<dialog ref={ref} className={`shopping-dialog${wide ? " shopping-dialog-wide" : ""}`} aria-label={label} onCancel={onClose} onClick={e => { if (e.target === e.currentTarget)
        onClose(); }}>{children}</dialog>, document.body);
}
