"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import type { Store } from "@/lib/store";

export function useLivePublicStore(initial: Store) {
  const router = useRouter();
  const [store, setStore] = useState(initial);
  const revisionRef = useRef(initial.revision);

  useEffect(() => {
    let active = true;
    let requestPending = false;

    async function refresh() {
      if (!active || requestPending || document.visibilityState !== "visible") return;
      requestPending = true;
      try {
        const slug = encodeURIComponent(initial.slug);
        const revisionResponse = await fetch(`/api/public/${slug}/revision`, { cache: "no-store" });
        if (!active) return;
        if (revisionResponse.status === 404) {
          router.refresh();
          return;
        }
        if (!revisionResponse.ok) throw new Error(`Public shop revision check failed (${revisionResponse.status}).`);
        const { revision } = await revisionResponse.json() as { revision: number };
        if (revision === revisionRef.current) return;
        const response = await fetch(`/api/public/${slug}`, { cache: "no-store" });
        if (!active) return;
        if (response.status === 404) {
          router.refresh();
          return;
        }
        if (!response.ok) throw new Error(`Public shop refresh failed (${response.status}).`);
        const next = await response.json() as Store;
        revisionRef.current = next.revision;
        setStore((current) => {
          return current.revision === next.revision ? current : next;
        });
      } catch (error) {
        if (active) console.error("Unable to refresh public shop data.", error);
      } finally {
        requestPending = false;
      }
    }

    const interval = window.setInterval(() => { void refresh(); }, 5000);
    window.addEventListener("focus", refresh);
    return () => {
      active = false;
      window.clearInterval(interval);
      window.removeEventListener("focus", refresh);
    };
  }, [initial.slug, router]);

  return { store, setStore };
}
