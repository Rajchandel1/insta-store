"use client";

// Browser notifications for new orders.
// We persist the permission preference so we don't pester the seller.

const PREF_KEY = "lume:notify:pref"; // "granted" | "denied" | "asked"

export function getNotifyPref(): "granted" | "denied" | "asked" | null {
  if (typeof window === "undefined") return null;
<<<<<<< HEAD
  try{return (localStorage.getItem(PREF_KEY) as any) || null;}catch{return null;}
=======
  return (localStorage.getItem(PREF_KEY) as any) || null;
>>>>>>> origin/main
}

export function setNotifyPref(v: "granted" | "denied" | "asked") {
  if (typeof window === "undefined") return;
<<<<<<< HEAD
  try{localStorage.setItem(PREF_KEY, v);}catch{}
=======
  localStorage.setItem(PREF_KEY, v);
>>>>>>> origin/main
}

export function notifyPermission(): NotificationPermission | "unsupported" {
  if (typeof window === "undefined" || !("Notification" in window)) return "unsupported";
  return Notification.permission;
}

export async function requestNotify(): Promise<NotificationPermission | "unsupported"> {
  if (typeof window === "undefined" || !("Notification" in window)) return "unsupported";
  try {
    const res = await Notification.requestPermission();
    setNotifyPref(res === "granted" ? "granted" : "denied");
    return res;
  } catch { return "denied"; }
}

export function fireNotification(title: string, body: string, opts?: NotificationOptions) {
  if (typeof window === "undefined" || !("Notification" in window)) return false;
  if (Notification.permission !== "granted") return false;
  try {
    const n = new Notification(title, {
      body,
      icon: "/favicon.ico",
      badge: "/favicon.ico",
      ...opts,
    });
    n.onclick = () => { window.focus(); n.close(); };
    return true;
  } catch { return false; }
}

// Soft chime — short web-audio beep so the seller hears it even if focused elsewhere
export function playChime() {
  if (typeof window === "undefined") return;
  try {
    const AC = (window.AudioContext || (window as any).webkitAudioContext);
    if (!AC) return;
    const ctx = new AC();
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.connect(g); g.connect(ctx.destination);
    o.type = "sine"; o.frequency.value = 880;
    g.gain.setValueAtTime(0.0001, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.18, ctx.currentTime + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.45);
<<<<<<< HEAD
    o.onended=()=>{void ctx.close().catch(()=>{});};o.start(); o.stop(ctx.currentTime + 0.5);
=======
    o.start(); o.stop(ctx.currentTime + 0.5);
>>>>>>> origin/main
  } catch {}
}
