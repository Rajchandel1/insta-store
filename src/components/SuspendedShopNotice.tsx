export default function SuspendedShopNotice({ shopName, owner = true }: { shopName?: string; owner?: boolean }) {
  const title = owner ? "Your shop is suspended" : "This shop is suspended";
  return (
    <main className="relative grid min-h-screen place-items-center overflow-hidden bg-cream px-4 py-10 text-ink">
      <div aria-hidden className="orbs"><span /></div>
      <section className="relative z-10 w-full max-w-xl rounded-3xl border border-white bg-white/90 p-7 text-center shadow-card sm:p-10">
        <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-rose-100 text-2xl text-rose-800" aria-hidden="true">!</span>
        <p className="mt-5 text-xs font-semibold uppercase tracking-[0.18em] text-ink/50">Shop unavailable</p>
        <h1 className="mt-2 font-display text-3xl sm:text-4xl">{title}</h1>
        <p className="mt-4 text-sm leading-6 text-ink/65">
          {shopName ? `${shopName} is temporarily unavailable. ` : "Your shop is temporarily unavailable. "}
          Please contact the admin for assistance and next steps.
        </p>
      </section>
    </main>
  );
}
