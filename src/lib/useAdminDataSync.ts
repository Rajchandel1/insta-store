"use client";

import { useEffect } from "react";
import { adminApi } from "@/lib/admin-api";

type AdminRevision = { revision: string };

export function useAdminDataSync(onChange: () => void) {
  useEffect(() => {
    let active = true;
    let requestPending = false;
    let lastFocusRefresh = 0;
    let currentRevision: string | null = null;

    async function checkRevision() {
      if (!active || requestPending || document.visibilityState !== "visible") return;
      requestPending = true;
      try {
        const result = await adminApi<AdminRevision>("/api/admin?section=revision", { cache: "no-store" });
        if (!active) return;
        if (currentRevision === null) {
          currentRevision = result.revision;
          return;
        }
        if (currentRevision !== result.revision) {
          currentRevision = result.revision;
          onChange();
        }
      } catch (error) {
        if (active) console.error("Unable to check for admin data updates.", error);
      } finally {
        requestPending = false;
      }
    }

    function refreshWhenVisible() {
      if (!active || document.visibilityState !== "visible") return;
      const now = Date.now();
      if (now - lastFocusRefresh < 1_000) return;
      lastFocusRefresh = now;
      onChange();
      void checkRevision();
    }

    void checkRevision();
    const interval = window.setInterval(() => { void checkRevision(); }, 10_000);
    document.addEventListener("visibilitychange", refreshWhenVisible);
    window.addEventListener("focus", refreshWhenVisible);

    return () => {
      active = false;
      window.clearInterval(interval);
      document.removeEventListener("visibilitychange", refreshWhenVisible);
      window.removeEventListener("focus", refreshWhenVisible);
    };
  }, [onChange]);
}
