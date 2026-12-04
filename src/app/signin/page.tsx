"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

export default function SignInPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setTimeout(() => router.push("/onboarding/shop"), 600);
  }

  return (
    <main className="relative grid min-h-screen bg-cream lg:grid-cols-2">
      {/* Left: form */}
      <div className="relative flex flex-col px-6 py-8 sm:px-12 lg:py-14">
        <Link href="/" className="flex items-center gap-2 text-ink">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-ink text-cream">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
              <path d="M12 2C9 6 6 8 6 13a6 6 0 0012 0c0-5-3-7-6-11z" fill="currentColor" />
            </svg>
          </span>
          <span className="font-display text-2xl">Lumé</span>
        </Link>

        <div className="m-auto w-full max-w-md py-12">
          <h1 className="font-display text-4xl leading-tight sm:text-5xl">Welcome ✨</h1>
          <p className="mt-3 text-ink/70">Let&apos;s get your store glowing in 5 minutes.</p>

          <form onSubmit={submit} className="mt-8 space-y-5">
            <div className="space-y-2">
              <label className="label">Email or phone</label>
              <input className="input" placeholder="you@brand.com" value={email} onChange={(e) => setEmail(e.target.value)} />
            </div>
            <button className="btn-primary w-full py-4 text-base" disabled={loading}>
              {loading ? "Signing you in…" : "Continue"}
            </button>
            <div className="relative my-4 text-center text-xs text-ink/40">
              <span className="bg-cream px-3">or</span>
              <div className="absolute left-0 right-0 top-1/2 -z-10 h-px bg-ink/10" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <button type="button" className="btn-outline py-3">Google</button>
              <button type="button" className="btn-outline py-3">Instagram</button>
            </div>
          </form>
          <p className="mt-8 text-center text-xs text-ink/50">
            By continuing you agree to our calm, friendly Terms.
          </p>
        </div>
      </div>

      {/* Right: visual */}
      <aside className="relative hidden overflow-hidden bg-ink lg:block">
        <div aria-hidden className="absolute inset-0">
          <div className="absolute -left-20 top-10 h-96 w-96 rounded-full bg-royal-500/50 blur-3xl" />
          <div className="absolute right-0 bottom-0 h-[28rem] w-[28rem] rounded-full bg-royal-700/40 blur-3xl" />
        </div>
        <div className="relative flex h-full flex-col justify-between p-12 text-cream">
          <span className="chip border-cream/20 bg-cream/10 text-cream/90 backdrop-blur w-fit">
            <span className="h-1.5 w-1.5 rounded-full bg-cream" /> A studio in your pocket
          </span>
          <div>
            <div className="font-display text-5xl leading-tight">
              &ldquo;I posted my Lumé link on Sunday.<br/>
              Got 12 orders by Monday.&rdquo;
            </div>
            <div className="mt-4 text-cream/60">— Aanya, Maison Lila Candles</div>
          </div>
        </div>
      </aside>
    </main>
  );
}
