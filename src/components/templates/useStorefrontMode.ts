"use client";
import {useEffect,useState} from "react";
import type {StorefrontMode} from "./registry";
const storageKey = "lume:storefront-mode";
const eventName = "lume:storefront-mode-change";
export function useStorefrontMode(preview = false) {
    const [mode,setMode] = useState<StorefrontMode>("light");
    useEffect(() => {
        if(preview) return;
        const media = window.matchMedia("(prefers-color-scheme: dark)");
        function sync() {
            let saved: string | null = null;
            try {saved = localStorage.getItem(storageKey);} catch {}
            setMode(saved === "light" || saved === "dark" ? saved : media.matches ? "dark" : "light");
        }
        sync();
        media.addEventListener("change",sync);
        window.addEventListener("storage",sync);
        window.addEventListener(eventName,sync);
        return () => {
            media.removeEventListener("change",sync);
            window.removeEventListener("storage",sync);
            window.removeEventListener(eventName,sync);
        };
    },[preview]);
    function toggle() {
        const next = mode === "dark" ? "light" : "dark";
        setMode(next);
        if(!preview) {
            try {localStorage.setItem(storageKey,next);} catch {return;}
            window.dispatchEvent(new Event(eventName));
        }
    }
    return {mode,toggle};
}
