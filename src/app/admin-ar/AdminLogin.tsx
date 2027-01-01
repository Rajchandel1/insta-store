"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";

export default function AdminLogin() {
  const router = useRouter();
  const [email, setEmail] = useState("admin123@gmail.com");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setBusy(true);
    try {
      const response = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Unable to sign in");
      router.refresh();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Unable to sign in");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="relative grid min-h-screen place-items-center overflow-hidden bg-cream px-5 py-12 text-ink">
      <div aria-hidden className="orbs"><span /></div>
      <section className="glass relative z-10 w-full max-w-md rounded-[2rem] p-7 shadow-card sm:p-10">
        <div className="mb-8 flex items-center gap-3">
          <span className="grid h-11 w-11 place-items-center rounded-2xl bg-ink font-display text-2xl text-cream">A</span>
          <div>
            <p className="font-display text-2xl">Arrlo</p>
            <p className="text-sm text-ink/60">Admin console</p>
          </div>
        </div>
        <h1 className="font-display text-4xl">Welcome back</h1>
        <p className="mt-2 text-sm text-ink/65">Sign in to manage shops, products, and sales.</p>
        <form className="mt-8 space-y-5" onSubmit={submit}>
          <label className="block space-y-2">
            <span className="label">Admin email</span>
            <input
              className="input"
              type="email"
              autoComplete="username"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
            />
          </label>
          <label className="block space-y-2">
            <span className="label">Password</span>
            <input
              className="input"
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(event) => setPassword(event.target.value)}
            />
          </label>
          {error && <p className="text-sm text-red-700" role="alert">{error}</p>}
          <button className="btn-primary w-full" type="submit" disabled={busy}>
            {busy ? "Verifying…" : "Sign in to admin"}
          </button>
        </form>
        <p className="mt-6 text-center text-xs text-ink/45">Authorized administrators only</p>
      </section>
    </main>
  );
}
