<<<<<<< HEAD
import {auth} from "@/server/auth/config";
import {readSeller} from "@/server/services/stores";
import {redirect} from "next/navigation";
import ClientLayout from "./ClientLayout";
import StoreGate from "@/components/StoreGate";
import type {Store} from "@/lib/store";
export default async function Layout({children}:{children:React.ReactNode}){const session=await auth();const id=(session?.user as {id?:string}|undefined)?.id;if(!id)redirect("/signin");const store=await readSeller(id);return <StoreGate initial={store as unknown as Store|null}><ClientLayout>{children}</ClientLayout></StoreGate>;}
=======
"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

const STEPS = [
  { path: "/onboarding/shop", label: "Shop" },
  { path: "/onboarding/products", label: "Products" },
  { path: "/onboarding/theme", label: "Theme" },
  { path: "/onboarding/launch", label: "Launch" },
];

export default function OnboardingLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const currentIdx = STEPS.findIndex((s) => pathname?.startsWith(s.path));
  const isCelebrate = pathname?.startsWith("/onboarding/live");

  return (
    <main className="relative min-h-screen bg-cream">
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        <div className="absolute -top-32 -left-32 h-[420px] w-[420px] rounded-full bg-royal-500/25 blur-[120px]" />
        <div className="absolute -bottom-32 -right-20 h-[460px] w-[460px] rounded-full bg-royal-700/20 blur-[140px]" />
      </div>

      <header className="mx-auto flex max-w-6xl items-center justify-between px-5 py-5 sm:px-8">
        <Link href="/" className="flex items-center gap-2">
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-ink text-cream">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
              <path d="M12 2C9 6 6 8 6 13a6 6 0 0012 0c0-5-3-7-6-11z" fill="currentColor" />
            </svg>
          </span>
          <span className="font-display text-xl">Lumé</span>
        </Link>
        {!isCelebrate && (
          <div className="text-sm text-ink/60">
            Step <span className="font-semibold text-ink">{Math.max(currentIdx + 1, 1)}</span> of {STEPS.length}
          </div>
        )}
      </header>

      {!isCelebrate && (
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <div className="flex items-center gap-2">
            {STEPS.map((s, i) => (
              <div key={s.path} className="flex flex-1 items-center gap-2">
                <div className="flex-1">
                  <div className={`h-1.5 rounded-full ${i <= currentIdx ? "bg-ink" : "bg-ink/10"} transition`} />
                </div>
              </div>
            ))}
          </div>
          <div className="mt-2 flex justify-between text-[11px] uppercase tracking-wider text-ink/40">
            {STEPS.map((s, i) => (
              <span key={s.path} className={i <= currentIdx ? "text-ink/70" : ""}>{s.label}</span>
            ))}
          </div>
        </div>
      )}

      <section className="mx-auto max-w-6xl px-5 py-10 sm:px-8 sm:py-14">{children}</section>
    </main>
  );
}
>>>>>>> origin/main
